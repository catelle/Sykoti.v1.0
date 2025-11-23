import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/superbase';
import { db } from '@/lib/firebaseSetup';
import { collection, getDocs } from 'firebase/firestore';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

export async function POST(request: NextRequest) {
  try {
    const { question } = await request.json();

    if (!question) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    // 1. Search Firebase for relevant testimonies
    const firebaseData = await searchFirebaseContent(question);
    
    // 2. Get Supabase websites for expert resources
    const { data: websites } = await supabase
      .from('websites')
      .select('url, content')
      .limit(3);

    // 3. Combine data sources
    let context = '';
    
    if (firebaseData.length > 0) {
      const testimonies = firebaseData.filter(item => item.type === 'testimony');
      const tips = firebaseData.filter(item => item.type === 'tip');
      
      if (testimonies.length > 0) {
        context += 'Real User Experiences:\n';
        testimonies.forEach((item, index) => {
          context += `${index + 1}. ${item.title}: ${item.content}\n`;
        });
        context += '\n';
      }
      
      if (tips.length > 0) {
        context += 'Community Tips:\n';
        tips.forEach((item, index) => {
          context += `${index + 1}. ${item.title}: ${item.content}\n`;
        });
        context += '\n';
      }
    }

    if (websites && websites.length > 0) {
      context += 'Expert Resources:\n';
      websites.forEach((site, index) => {
        if (site.content?.text) {
          context += `${index + 1}. From ${site.url}: ${site.content.text}\n`;
        }
      });
    }

    // 4. Detect language and generate answer with Gemini
    const frenchWords = ['qu\'est', 'comment', 'quoi', 'pourquoi', 'que', 'qui', 'quand', 'où', 'est-ce', 'c\'est'];
    const isFrench = /[àâäéèêëïîôöùûüÿç]/.test(question) || 
                    frenchWords.some(word => question.toLowerCase().includes(word));
    
    const prompt = isFrench ? 
      `Tu es un assistant expert en cybersécurité. RÉPONDS EN FRANÇAIS UNIQUEMENT à cette question: "${question}"

Informations disponibles:
${context}

IMPORTANT: Ta réponse doit être ENTIÈREMENT en français. Fournis une réponse utile qui:
1. Utilise les expériences d'utilisateurs réels quand disponibles
2. Inclut des conseils d'experts
3. Donne des conseils pratiques
4. Mentionne les ressources d'experts pour approfondir

RÉPONDS SEULEMENT EN FRANÇAIS.` :
      `You are a cybersecurity expert assistant. Answer this question in English: "${question}"

Available information:
${context}

Provide a helpful answer that:
1. Uses real user experiences when available
2. Includes expert guidance
3. Gives practical tips
4. Mentions expert resources for deeper knowledge`;

    const result = await model.generateContent(prompt);
    const answer = result.response.text() || 'No answer generated';

    // 5. Store query in Supabase
    await supabase
      .from('queries')
      .insert({
        user_query: question,
        response: answer
      });

    return NextResponse.json({
      success: true,
      question,
      answer,
      userExperiences: firebaseData.length,
      expertResources: websites?.map(w => w.url) || [],
      sources: websites?.map(w => w.url) || []
    });

  } catch (error) {
    console.error('Error processing question:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function searchFirebaseContent(question: string): Promise<any[]> {
  try {
    const keywords = question.toLowerCase().split(' ').filter(word => word.length > 3);
    const results = [];

    // Search in historyCollection (testimonies)
    const historySnapshot = await getDocs(collection(db, 'historyCollection'));
    historySnapshot.docs.forEach(doc => {
      const data = doc.data();
      const searchText = `${data.title} ${data.introduction} ${data.developpement}`.toLowerCase();
      
      const hasMatch = keywords.some(keyword => searchText.includes(keyword));
      
      if (hasMatch) {
        results.push({
          id: doc.id,
          title: data.title,
          content: `${data.introduction} ${data.developpement}`.substring(0, 200),
          category: data.storyCat,
          type: 'testimony'
        });
      }
    });

    // Search in astuce collection (tips)
    const astuceSnapshot = await getDocs(collection(db, 'astuce'));
    astuceSnapshot.docs.forEach(doc => {
      const data = doc.data();
      const searchText = `${data.title} ${data.content || data.description || ''}`.toLowerCase();
      
      const hasMatch = keywords.some(keyword => searchText.includes(keyword));
      
      if (hasMatch) {
        results.push({
          id: doc.id,
          title: data.title,
          content: (data.content || data.description || '').substring(0, 200),
          category: data.category || 'tip',
          type: 'tip'
        });
      }
    });

    return results.slice(0, 5);
  } catch (error) {
    console.error('Error searching Firebase:', error);
    return [];
  }
}