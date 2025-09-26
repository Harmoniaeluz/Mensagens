import React from 'react';
import type { Message } from '../types';

// Keyframes for the card animation
const styles = `
  @keyframes cardFadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  .animate-card-fade-in-up {
    animation: cardFadeInUp 0.5s ease-out forwards;
    opacity: 0; /* Start hidden */
  }
`;

if (!document.getElementById('card-styles')) {
    const styleSheet = document.createElement("style");
    styleSheet.id = 'card-styles';
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}

const ShareButtons: React.FC<{ text: string }> = ({ text }) => {
  const encodedText = encodeURIComponent(text);
  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=https://example.com&quote=${encodedText}`; // Note: FB sharer needs a real URL. Using a placeholder.

  return (
    <div className="flex items-center space-x-4 mt-4 text-gray-500">
      <span className="text-sm font-medium">Compartilhar:</span>
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Compartilhar no WhatsApp" className="hover:text-green-500 transition-colors">
        {/* WhatsApp Icon */}
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.487 5.235 3.487 8.413 0 6.557-5.338 11.892-11.894 11.892-1.99 0-3.903-.52-5.586-1.456l-6.354 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.886-.001 2.267.655 4.398 1.908 6.161l-1.317 4.834 4.92-1.305z"/></svg>
      </a>
      <a href={facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Compartilhar no Facebook" className="hover:text-blue-600 transition-colors">
        {/* Facebook Icon */}
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v2.385z"/></svg>
      </a>
    </div>
  );
};

interface MessageCardProps {
  message: Message;
  animationIndex: number;
}

const MessageCard: React.FC<MessageCardProps> = ({ message, animationIndex }) => {
  const animationDelay = `${animationIndex * 100}ms`;

  return (
    <div 
      className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-card-fade-in-up"
      style={{ animationDelay }}
    >
      <div className="p-6 relative">
        <div className="absolute top-2 left-4 text-7xl text-teal-100 font-serif z-0 opacity-80">“</div>
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{message.title}</h2>
          <p className="text-gray-600 leading-relaxed text-lg mb-4">
            {message.messageBody}
          </p>
          <p className="text-right text-gray-500 italic">— {message.author}</p>
          <ShareButtons text={`"${message.messageBody}" - ${message.author}`} />
        </div>
      </div>
    </div>
  );
};

export default MessageCard;