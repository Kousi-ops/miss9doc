import React from 'react';

interface SectionTitleProps {
  tamil: string;
  english: string;
}

const SectionTitle: React.FC<SectionTitleProps> = ({ tamil, english }) => (
  <div>
    <p style={{ fontSize: 12, color: '#F97316', margin: 0 }}>{tamil}</p>
    <h2 style={{ margin: '8px 0 0', color: '#fff' }}>{english}</h2>
  </div>
);

export default SectionTitle;
