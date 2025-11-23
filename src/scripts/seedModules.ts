import { db } from '@/lib/firebaseSetup';
import { collection, addDoc } from 'firebase/firestore';
import { sampleModules } from '@/data/sampleModules';
import { additionalModules } from '@/data/additionalModules';

export async function seedModules() {
  try {
    console.log('Starting to seed modules...');
    
    const allModules = [...sampleModules, ...additionalModules];
    
    for (const module of allModules) {
      await addDoc(collection(db, 'tutorModules'), module);
      console.log(`Added module: ${module.title}`);
    }
    
    console.log('All modules seeded successfully!');
    return { success: true, message: 'Modules seeded successfully' };
  } catch (error) {
    console.error('Error seeding modules:', error);
    return { success: false, error: String(error) };
  }
}