import { db, storage } from '@/lib/firebaseSetup';
import { supabase } from '@/lib/supabaseSetup';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { ref, getDownloadURL, listAll } from 'firebase/storage';

interface MigrationResult {
  success: boolean;
  oldUrl: string;
  newUrl: string;
  error?: string;
}

export class FirebaseToSupabaseMigrator {
  private bucketName = 'sykoti-storage';
  private backupLog: Array<{docId: string, collection: string, field: string, oldUrl: string, newUrl: string | null}> = [];
  private urlMapping: Map<string, string> = new Map(); // Firebase URL -> Supabase URL

  async migrateAllImages(): Promise<void> {
    console.log('🚀 Starting Firebase to Supabase migration...');
    
    try {
      // Step 1: Migrate all files directly from Firebase Storage
      await this.migrateFirebaseStorage();
      
      // Step 2: Update Firestore URLs
      const collections = ['usersCollection', 'news', 'astuces', 'scams', 'temoignage'];
      for (const collectionName of collections) {
        await this.migrateCollection(collectionName);
      }
      
      console.log(`✅ Migration completed successfully! Mapped ${this.urlMapping.size} URLs`);
      console.log('🗺️ URL Mapping Summary:', Array.from(this.urlMapping.entries()).slice(0, 5));
    } catch (error) {
      console.error('❌ Migration failed:', error);
    }
  }

  private async migrateFirebaseStorage(): Promise<void> {
    console.log('📁 Scanning Firebase Storage directly...');
    
    const folders = ['images', 'imagesEvenement', 'imagesFreeService', 'imagesHistory', 'logos', 'profile_pictures', 'sections'];
    let totalProcessed = 0;
    
    for (let i = 0; i < folders.length; i++) {
      const folder = folders[i];
      console.log(`📂 Processing folder ${i + 1}/${folders.length}: ${folder}`);
      const processed = await this.migrateFolderContents(folder);
      totalProcessed += processed;
      console.log(`✅ Completed ${folder}: ${processed} files processed`);
    }
    
    console.log(`📊 Total files processed: ${totalProcessed}`);
  }

  private async migrateFolderContents(folderPath: string): Promise<number> {
    let processedCount = 0;
    try {
      const folderRef = ref(storage, folderPath);
      const result = await listAll(folderRef);
      
      console.log(`📂 Found ${result.items.length} files in '${folderPath || 'root'}'`);
      
      if (result.items.length === 0) {
        console.log(`⚠️ No files found in folder: ${folderPath}`);
        return 0;
      }
      
      // Migrate files in current folder (limit to first 3 for testing)
      const itemsToProcess = result.items.slice(0, 3);
      
      for (let i = 0; i < itemsToProcess.length; i++) {
        const itemRef = itemsToProcess[i];
        try {
          console.log(`🔄 Processing ${i + 1}/${itemsToProcess.length}: ${itemRef.name}`);
          const downloadURL = await getDownloadURL(itemRef);
          const newUrl = await this.migrateImage(downloadURL);
          if (newUrl) {
            this.urlMapping.set(downloadURL, newUrl);
            processedCount++;
            console.log(`✅ Migrated: ${itemRef.fullPath}`);
          }
        } catch (error) {
          console.error(`❌ Failed to migrate ${itemRef.fullPath}:`, error);
        }
      }
      
      // Skip subfolders for now to avoid timeout
      if (result.prefixes.length > 0) {
        console.log(`⏭️ Skipping ${result.prefixes.length} subfolders for now`);
      }
    } catch (error) {
      console.error(`❌ Error scanning folder '${folderPath}':`, error);
    }
    return processedCount;
  }

  private async migrateCollection(collectionName: string): Promise<void> {
    console.log(`📂 Migrating collection: ${collectionName}`);
    
    const querySnapshot = await getDocs(collection(db, collectionName));
    console.log(`📊 Found ${querySnapshot.docs.length} documents in ${collectionName}`);
    
    for (const docSnapshot of querySnapshot.docs) {
      const data = docSnapshot.data();
      const docId = docSnapshot.id;
      console.log(`🔍 Processing document ${docId}:`, Object.keys(data));
      
      // Find all fields that contain Firebase Storage URLs
      const updatedData = await this.processDocumentFields(data, docId, collectionName);
      
      if (Object.keys(updatedData).length > 0) {
        // IMPORTANT: Only updates Firestore URLs, does NOT delete Firebase Storage files
        await updateDoc(doc(db, collectionName, docId), updatedData);
        console.log(`✅ Updated document ${docId} in ${collectionName}`);
      } else {
        console.log(`⏭️ No Firebase URLs found in document ${docId}`);
      }
    }
  }

  private async processDocumentFields(data: any, docId: string, collectionName: string): Promise<any> {
    const updates: any = {};
    
    for (const [key, value] of Object.entries(data)) {
      console.log(`🔎 Checking field ${key}:`, typeof value, value);
      if (typeof value === 'string' && this.isFirebaseStorageUrl(value)) {
        console.log(`🔥 Found Firebase URL in ${key}: ${value}`);
        
        // Check if we already have this URL mapped
        let newUrl = this.urlMapping.get(value);
        
        if (!newUrl) {
          // If not mapped, try to migrate it
          try {
            newUrl = await this.migrateImage(value);
            if (newUrl) {
              this.urlMapping.set(value, newUrl);
            }
          } catch (error) {
            console.error(`❌ Failed to migrate ${key}:`, error);
          }
        }
        
        if (newUrl) {
          updates[key] = newUrl;
          this.backupLog.push({
            docId,
            collection: collectionName,
            field: key,
            oldUrl: value,
            newUrl: newUrl
          });
          console.log(`🔄 Updated ${key}: ${value} -> ${newUrl}`);
        }
      }
    }
    
    return updates;
  }

  private isFirebaseStorageUrl(url: string): boolean {
    return url.includes('firebasestorage.googleapis.com') || 
           url.includes('sykoti.appspot.com');
  }

  private async migrateImage(firebaseUrl: string): Promise<string | null> {
    try {
      // Extract file path from Firebase URL
      const filePath = this.extractFilePathFromUrl(firebaseUrl);
      if (!filePath) {
        console.error('Could not extract file path from:', firebaseUrl);
        return null;
      }

      console.log(`📥 Downloading: ${filePath}`);
      
      // Test Supabase connection first
      const { data: testData, error: testError } = await supabase.storage.listBuckets();
      if (testError) {
        console.error('Supabase connection failed:', testError);
        return null;
      }
      
      // Download image from Firebase
      const response = await fetch(firebaseUrl);
      if (!response.ok) throw new Error(`Failed to fetch: ${response.statusText}`);
      
      const blob = await response.blob();
      console.log(`📋 File size: ${blob.size} bytes, type: ${blob.type}`);
      
      const file = new File([blob], filePath.split('/').pop() || 'file', { type: blob.type });

      console.log(`📤 Uploading to Supabase: ${filePath}`);
      
      // Upload to Supabase
      const { data, error } = await supabase.storage
        .from(this.bucketName)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) {
        console.error('Supabase upload error:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        return null;
      }

      console.log('Upload response:', data);
      
      // Get public URL from Supabase
      const { data: publicUrlData } = supabase.storage
        .from(this.bucketName)
        .getPublicUrl(filePath);

      console.log(`✅ Uploaded successfully: ${publicUrlData.publicUrl}`);
      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Migration error:', error);
      return null;
    }
  }

  private extractFilePathFromUrl(url: string): string | null {
    try {
      // Extract path from Firebase Storage URL
      const urlObj = new URL(url);
      const pathMatch = urlObj.pathname.match(/\/o\/(.+?)\?/);
      if (pathMatch) {
        return decodeURIComponent(pathMatch[1]);
      }
      
      // Alternative extraction method
      const altMatch = url.match(/\/([^\/\?]+\.(jpg|jpeg|png|gif|webp|svg))(\?|$)/i);
      if (altMatch) {
        return altMatch[1];
      }
      
      return null;
    } catch (error) {
      console.error('URL parsing error:', error);
      return null;
    }
  }

  // Method to migrate specific document
  async migrateDocument(collectionName: string, docId: string): Promise<void> {
    console.log(`📄 Migrating document: ${collectionName}/${docId}`);
    
    const docRef = doc(db, collectionName, docId);
    const docSnapshot = await getDocs(collection(db, collectionName));
    
    const targetDoc = docSnapshot.docs.find(doc => doc.id === docId);
    if (!targetDoc) {
      console.error(`Document ${docId} not found`);
      return;
    }

    const data = targetDoc.data();
    const updatedData = await this.processDocumentFields(data, docId, collectionName);
    
    if (Object.keys(updatedData).length > 0) {
      await updateDoc(docRef, updatedData);
      console.log(`✅ Updated document ${docId}`);
    }
  }

  // Method to create Supabase bucket if it doesn't exist
  async createBucketIfNotExists(): Promise<void> {
    console.log(`📦 Checking/Creating bucket: ${this.bucketName}`);
    
    // Try to list buckets first to check if it exists
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('❌ Failed to list buckets:', listError);
      return;
    }
    
    const bucketExists = buckets?.some(bucket => bucket.name === this.bucketName);
    
    if (bucketExists) {
      console.log('✅ Bucket already exists:', this.bucketName);
      return;
    }
    
    // Create bucket with minimal config to avoid RLS issues
    const { data, error } = await supabase.storage.createBucket(this.bucketName, {
      public: false, // Start with private to avoid RLS issues
      fileSizeLimit: 52428800 // 50MB
    });

    if (error) {
      console.error('❌ Failed to create bucket:', error);
      console.log('🔧 Please create the bucket manually in Supabase dashboard');
    } else {
      console.log('✅ Bucket created successfully:', this.bucketName);
    }
  }
}

// Test function
export async function testMigration() {
  console.log('🧪 Testing migration components...');
  
  // Test Firebase Storage access
  try {
    const rootRef = ref(storage, '');
    const result = await listAll(rootRef);
    console.log(`✅ Firebase: Found ${result.items.length} files and ${result.prefixes.length} folders`);
    console.log('📁 Folders:', result.prefixes.map(p => p.name));
  } catch (error) {
    console.error('❌ Firebase test failed:', error);
  }
  
  // Test Supabase connection
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    if (error) throw error;
    console.log('✅ Supabase connected');
    console.log('📦 Buckets:', buckets?.map(b => b.name));
  } catch (error) {
    console.error('❌ Supabase test failed:', error);
  }
}

// Usage function
export async function runMigration() {
  const migrator = new FirebaseToSupabaseMigrator();
  
  // Create bucket first
  await migrator.createBucketIfNotExists();
  
  // Run full migration
  await migrator.migrateAllImages();
}

