const onlineSafetyWebsites = [
  'https://www.cisa.gov/cybersecurity',
  'https://www.nist.gov/cybersecurity',
  'https://www.ftc.gov/business-guidance/privacy-security',
  'https://staysafeonline.org/',
  'https://www.cybersecurity.org/'
];

async function populateWebsites() {
  // Import supabase here to avoid module issues
  const { createClient } = await import('@supabase/supabase-js');
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    return [{ status: 'error', error: 'Supabase credentials not found' }];
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  console.log('Starting to populate online safety websites...');
  
  const results = [];
  
  for (const url of onlineSafetyWebsites) {
    try {
      const { data, error } = await supabase
        .from('websites')
        .insert({ url })
        .select();
      
      if (error && !error.message.includes('duplicate')) {
        console.error(`Error inserting ${url}:`, error);
        results.push({ url, status: 'error', error: error.message });
      } else {
        console.log(`✓ Added ${url}`);
        results.push({ url, status: 'processed' });
      }
      
    } catch (error) {
      console.error(`Error processing ${url}:`, error);
      results.push({ url, status: 'error', error: String(error) });
    }
  }
  
  console.log('\n=== Summary ===');
  console.log(`Total URLs: ${onlineSafetyWebsites.length}`);
  console.log(`Processed: ${results.filter(r => r.status === 'processed').length}`);
  console.log(`Errors: ${results.filter(r => r.status === 'error').length}`);
  
  return results;
}

export default populateWebsites;