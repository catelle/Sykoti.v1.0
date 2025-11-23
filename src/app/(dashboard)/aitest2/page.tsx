// pages/query.tsx

import QueryForm from "@/components/QueryForm";

const QueryPage = () => {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>Ask a Security Question</h1>
      <p>Type your security-related query, and we'll fetch relevant information.</p>

      {/* The QueryForm Component */}
      <QueryForm />
    </div>
  );
};

export default QueryPage;
