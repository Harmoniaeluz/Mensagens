import React from 'react';

interface HeaderProps {
  logoSrc: string | null;
  siteTitle: string;
  siteSubtitle: string;
  titleColor: string;
  backgroundColor: string;
  isLoggedIn: boolean;
  isAdminMode: boolean;
  onShowLogin: () => void;
  onLogout: () => void;
  onToggleAdmin: () => void;
}

const Header: React.FC<HeaderProps> = ({
  logoSrc,
  siteTitle,
  siteSubtitle,
  titleColor,
  backgroundColor,
  isLoggedIn,
  isAdminMode,
  onShowLogin,
  onLogout,
  onToggleAdmin,
}) => {
  return (
    <header className="text-white shadow-md" style={{ backgroundColor }}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-4">
            {logoSrc && <img src={logoSrc} alt="Logo" className="h-12 w-auto" />}
            <div>
              <h1 className="text-3xl font-bold tracking-tight" style={{ color: titleColor }}>
                {siteTitle}
              </h1>
              <p className="opacity-90 mt-1" style={{color: titleColor, opacity: 0.8}}>{siteSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                {isAdminMode && (
                  <a href="/" target="_blank" rel="noopener noreferrer" title="Ver site em nova aba" className="text-white hover:bg-white/20 p-2 rounded-full transition-colors">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </a>
                )}
                 <button
                  onClick={onToggleAdmin}
                  className="px-4 py-2 text-sm font-semibold bg-white/20 rounded-md hover:bg-white/30 transition-colors"
                >
                  {isAdminMode ? 'Voltar ao Painel' : 'Painel'}
                </button>
                <button
                  onClick={onLogout}
                  className="px-4 py-2 text-sm font-semibold bg-red-500/80 rounded-md hover:bg-red-500 transition-colors"
                >
                  Sair
                </button>
              </>
            ) : (
              <button
                onClick={onShowLogin}
                className="px-4 py-2 text-sm font-semibold bg-white/20 rounded-md hover:bg-white/30 transition-colors"
              >
                Painel
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
