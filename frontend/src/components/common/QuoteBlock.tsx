import React from 'react';

interface QuoteBlockProps {
  tamil: string;
  english: string;
}

const QuoteBlock: React.FC<QuoteBlockProps> = ({ tamil, english }) => (
  <blockquote style={{ color: '#c8c8e8', borderLeft: '4px solid #F97316', paddingLeft: 16, margin: 0 }}>
    <p style={{ margin: '0 0 8px' }}>{english}</p>
    <footer style={{ fontSize: 12, color: '#888' }}>{tamil}</footer>
  </blockquote>
);

export default QuoteBlock;
