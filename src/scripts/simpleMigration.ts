import { storage } from '@/lib/firebaseSetup';
import { supabase } from '@/lib/supabaseSetup';
import { ref, listAll, getDownloadURL } from 'firebase/storage';

export async function runSimpleMigration() {
  console.log('🚀 Starting SIMPLE migration...');
  
  try {
    // Step 1: List what's actually in Firebase Storage
    console.log('📁 Checking Firebase Storage root...');
    const rootRef = ref(storage, '');
    const rootResult = await listAll(rootRef);
    
    console.log(`Found ${rootResult.items.length} files in root`);
    console.log(`Found ${rootResult.prefixes.length} folders in root`);
    
    if (rootResult.prefixes.length > 0) {
      console.log('Folders:', rootResult.prefixes.map(p => p.name));
    }
    
    // Step 2: Try to migrate just ONE file from root
    if (rootResult.items.length > 0) {
      const firstFile = rootResult.items[0];
      console.log(`🔄 Trying to migrate: ${firstFile.name}`);
      
      const downloadURL = await getDownloadURL(firstFile);
      console.log(`📥 Download URL: ${downloadURL}`);
      
      // Download the file
      const response = await fetch(downloadURL);
      const blob = await response.blob();
      console.log(`📋 File size: ${blob.size} bytes`);
      
      // Upload to Supabase
      const { data, error } = await supabase.storage
        .from('sykoti-storage')
        .upload(`test/${firstFile.name}`, blob, { upsert: true });
      
      if (error) {
        console.error('❌ Upload failed:', error);
      } else {
        console.log('✅ Upload successful:', data);
      }
    }
    
    // Step 3: Check first folder if no files in root
    if (rootResult.items.length === 0 && rootResult.prefixes.length > 0) {
      const firstFolder = rootResult.prefixes[0];
      console.log(`📂 Checking folder: ${firstFolder.name}`);
      
      const folderResult = await listAll(firstFolder);
      console.log(`Found ${folderResult.items.length} files in ${firstFolder.name}`);
      
      if (folderResult.items.length > 0) {
        const firstFile = folderResult.items[0];
        console.log(`🔄 Trying to migrate: ${firstFile.fullPath}`);
        
        const downloadURL = await getDownloadURL(firstFile);
        const response = await fetch(downloadURL);
        const blob = await response.blob();
        
        const { data, error } = await supabase.storage
          .from('sykoti-storage')
          .upload(firstFile.fullPath, blob, { upsert: true });
        
        if (error) {
          console.error('❌ Upload failed:', error);
        } else {
          console.log('✅ Upload successful:', data);
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  }
}