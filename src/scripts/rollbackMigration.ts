import { db } from '@/lib/firebaseSetup';
import { doc, updateDoc } from 'firebase/firestore';

interface BackupEntry {
  docId: string;
  collection: string;
  field: string;
  oldUrl: string;
  newUrl: string;
}

export async function rollbackMigration(backupLog: BackupEntry[]): Promise<void> {
  console.log('🔄 Starting rollback...');
  
  for (const entry of backupLog) {
    try {
      await updateDoc(doc(db, entry.collection, entry.docId), {
        [entry.field]: entry.oldUrl
      });
      console.log(`✅ Rolled back ${entry.collection}/${entry.docId}/${entry.field}`);
    } catch (error) {
      console.error(`❌ Failed to rollback ${entry.collection}/${entry.docId}:`, error);
    }
  }
  
  console.log('✅ Rollback completed');
}