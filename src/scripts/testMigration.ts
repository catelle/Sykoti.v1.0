import { storage } from '@/lib/firebaseSetup';
import { supabase } from '@/lib/supabaseSetup';
import { ref, listAll } from 'firebase/storage';

export async function testMigration() {
  console.log('🧪 Testing migration components...');
  
  // Test 1: Check Firebase Storage access
  try {
    console.log('1️⃣ Testing Firebase Storage access...');
    const rootRef = ref(storage, '');
    const result = await listAll(rootRef);
    console.log(`✅ Firebase: Found ${result.items.length} files and ${result.prefixes.length} folders`);
    
    if (result.prefixes.length > 0) {
      console.log('📁 Folders found:', result.prefixes.map(p => p.name));
    }
    
    if (result.items.length > 0) {
      console.log('📄 Files found:', result.items.slice(0, 3).map(i => i.name));
    }
  } catch (error) {
    console.error('❌ Firebase Storage test failed:', error);
  }
  
  // Test 2: Check Supabase connection
  try {
    console.log('2️⃣ Testing Supabase connection...');
    const { data: buckets, error } = await supabase.storage.listBuckets();
    if (error) throw error;
    console.log('✅ Supabase: Connected successfully');
    console.log('📦 Buckets:', buckets?.map(b => b.name) || []);
  } catch (error) {
    console.error('❌ Supabase test failed:', error);
  }
  
  // Test 3: Check specific folders
  const folders = ['images', 'logos', 'profile_pictures'];
  for (const folder of folders) {
    try {
      console.log(`3️⃣ Testing folder: ${folder}`);
      const folderRef = ref(storage, folder);
      const result = await listAll(folderRef);
      console.log(`✅ ${folder}: ${result.items.length} files, ${result.prefixes.length} subfolders`);
    } catch (error) {
      console.log(`❌ ${folder}: ${error}`);
    }
  }
}