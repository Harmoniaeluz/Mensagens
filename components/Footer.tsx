import React from 'react';

interface FooterProps {
  line1: string;
  line2: string;
  backgroundColor: string;
}

const Footer: React.FC<FooterProps> = ({ line1, line2, backgroundColor }) => {
  // Simple check to add http:// if missing for the link
  const websiteUrl = line2.startsWith('http') ? line2 : `http://${line2}`;

  return (
    <footer 
      className="text-white mt-12 py-6"
      style={{ backgroundColor: backgroundColor }}
    >
      <div className="container mx-auto text-center">
        <p className="font-semibold">{line1}</p>
        <a 
          href={websiteUrl}
          target="_blank" 
          rel="noopener noreferrer"
          className="text-gray-400 hover:text-teal-300 transition-colors duration-300"
        >
          {line2}
        </a>
      </div>
    </footer>
  );
};

export default Footer;