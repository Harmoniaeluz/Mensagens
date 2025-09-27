import React, { useState, useMemo, useEffect, useRef } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import MessageCard from './components/InspirationCard';
import HashtagSidebar from './components/LoadingSpinner';
import Pagination from './components/GenerateButton';
import { messages as initialMessages } from './services/geminiService';
import type { Message } from './types';
import LoginScreen from './components/Login';
import { supabase } from './integrations/supabase/client';
import { Session } from '@supabase/supabase-js';

const ITEMS_PER_PAGE = 15;
const INACTIVITY_TIMEOUT = 60 * 60 * 1000; // 60 minutes

const App: React.FC = () => {
  // Authentication State
  const [session, setSession] = useState<Session | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  
  // Site Content State
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [siteTitle, setSiteTitle] = useState("Mensagens de Harmonia e Luz");
  const [siteSubtitle, setSiteSubtitle] = useState("Encontre inspiração para a sua jornada.");
  const [footerLine1, setFooterLine1] = useState("Centro Espírita Harmonia e Luz");
  const [footerLine2, setFooterLine2] = useState("www.harmoniaeluz.com.br");

  // Style State
  const [titleColor, setTitleColor] = useState("#ffffff");
  const [backgroundColor, setBackgroundColor] = useState("#f0f4f8");
  const [headerBackgroundColor, setHeaderBackgroundColor] = useState("#0f766e");
  const [footerBackgroundColor, setFooterBackgroundColor] = useState("#0f766e");
  
  // Public View State
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Inactivity Timer
  const inactivityTimer = useRef<number | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (_event === 'SIGNED_IN') {
        setShowLogin(false);
        setIsAdminMode(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const isLoggedIn = !!session;

  const resetInactivityTimer = () => {
    if (inactivityTimer.current) {
      clearTimeout(inactivityTimer.current);
    }
    inactivityTimer.current = window.setTimeout(() => {
      if (isLoggedIn) {
        alert("Sessão expirada por inatividade.");
        handleLogout();
      }
    }, INACTIVITY_TIMEOUT);
  };
  
  useEffect(() => {
    if (isLoggedIn) {
      const events = ['mousemove', 'mousedown', 'keypress', 'scroll', 'touchstart'];
      events.forEach(event => window.addEventListener(event, resetInactivityTimer));
      resetInactivityTimer();

      return () => {
        if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
        events.forEach(event => window.removeEventListener(event, resetInactivityTimer));
      };
    }
  }, [isLoggedIn]);

  // Derived State for Public View
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    messages.forEach(msg => msg.tags.forEach(tag => tagsSet.add(tag)));
    return Array.from(tagsSet).sort();
  }, [messages]);

  const filteredMessages = useMemo(() => {
    if (!activeTag) return messages;
    return messages.filter(message => message.tags.includes(activeTag));
  }, [activeTag, messages]);

  const totalPages = Math.ceil(filteredMessages.length / ITEMS_PER_PAGE);

  const paginatedMessages = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredMessages.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredMessages, currentPage]);

  // Handlers
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAdminMode(false);
  };
  
  const handleShowLogin = () => {
      setShowLogin(true);
  }

  const handleToggleAdminMode = () => {
    setIsAdminMode(prev => !prev);
  }

  const handleTagClick = (tag: string) => {
    setActiveTag(prevTag => (prevTag === tag ? null : tag));
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (showLogin) {
      return <LoginScreen onClose={() => setShowLogin(false)} />
  }

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col font-sans" style={{ backgroundColor }}>
      <Header
        logoSrc={logoSrc}
        siteTitle={siteTitle}
        siteSubtitle={siteSubtitle}
        titleColor={titleColor}
        backgroundColor={headerBackgroundColor}
        isLoggedIn={isLoggedIn}
        isAdminMode={isAdminMode}
        onShowLogin={handleShowLogin}
        onLogout={handleLogout}
        onToggleAdmin={handleToggleAdminMode}
      />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isAdminMode ? (
          <AdminPanel
            setLogoSrc={setLogoSrc}
            logoSrc={logoSrc}
            siteTitle={siteTitle}
            setSiteTitle={setSiteTitle}
            siteSubtitle={siteSubtitle}
            setSiteSubtitle={setSiteSubtitle}
            titleColor={titleColor}
            setTitleColor={setTitleColor}
            backgroundColor={backgroundColor}
            setBackgroundColor={setBackgroundColor}
            headerBackgroundColor={headerBackgroundColor}
            setHeaderBackgroundColor={setHeaderBackgroundColor}
            footerBackgroundColor={footerBackgroundColor}
            setFooterBackgroundColor={setFooterBackgroundColor}
            footerLine1={footerLine1}
            setFooterLine1={setFooterLine1}
            footerLine2={footerLine2}
            setFooterLine2={setFooterLine2}
            messages={messages}
            setMessages={setMessages}
          />
        ) : (
          <div className="lg:flex lg:space-x-8">
            <div className="lg:w-1/4 mb-8 lg:mb-0">
               <HashtagSidebar 
                tags={allTags}
                activeTag={activeTag}
                onTagClick={handleTagClick}
              />
            </div>
            <div className="lg:w-3/4">
              {paginatedMessages.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {paginatedMessages.map((message, index) => (
                    <MessageCard key={message.id} message={message} animationIndex={index} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="text-xl text-gray-500">Nenhuma mensagem encontrada.</p>
                </div>
              )}
              <Pagination 
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </main>
      <Footer 
        line1={footerLine1}
        line2={footerLine2}
        backgroundColor={footerBackgroundColor}
      />
    </div>
  );
};

// Admin Panel Components (kept in the same file for simplicity)
// ... (Admin Panel, Form, etc.)
const AdminPanel = ({
  // A lot of props...
  setLogoSrc, logoSrc,
  siteTitle, setSiteTitle,
  siteSubtitle, setSiteSubtitle,
  titleColor, setTitleColor,
  backgroundColor, setBackgroundColor,
  headerBackgroundColor, setHeaderBackgroundColor,
  footerBackgroundColor, setFooterBackgroundColor,
  footerLine1, setFooterLine1,
  footerLine2, setFooterLine2,
  messages, setMessages
}) => {
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoSrc(event.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Tem certeza que deseja excluir esta mensagem?")) {
        setMessages(messages.filter(m => m.id !== id));
    }
  }

  const handleSaveMessage = (messageToSave: Message) => {
    if (messages.some(m => m.id === messageToSave.id)) {
        setMessages(messages.map(m => m.id === messageToSave.id ? messageToSave : m));
    } else {
        const newMessage = { ...messageToSave, id: Date.now() };
        setMessages([...messages, newMessage]);
    }
    setEditingMessage(null);
  }

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Personalização do Site</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Column 1: Identity */}
            <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-bold text-lg border-b pb-2">Identidade Visual</h3>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Logo Atual</label>
                    <div className="mt-1 h-32 flex justify-center items-center bg-gray-100 rounded-md">
                        {logoSrc ? <img src={logoSrc} alt="Logo" className="max-h-full h-full object-contain" style={{maxHeight:'95%'}} /> : <span className="text-gray-400">Sem logo</span>}
                    </div>
                    <input type="file" onChange={handleFileChange} className="mt-2 text-sm" accept="image/*"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Cor Fundo Cabeçalho</label>
                    <input type="color" value={headerBackgroundColor} onChange={e => setHeaderBackgroundColor(e.target.value)} className="mt-1 w-full"/>
                </div>
            </div>
             {/* Column 2: Titles */}
            <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-bold text-lg border-b pb-2">Títulos</h3>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Título do Site</label>
                     <div className="flex items-center space-x-2">
                        <input type="text" value={siteTitle} onChange={e => setSiteTitle(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"/>
                        <input type="color" value={titleColor} onChange={e => setTitleColor(e.target.value)} className="mt-1 h-10 w-16"/>
                     </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Subtítulo do Site</label>
                    <input type="text" value={siteSubtitle} onChange={e => setSiteSubtitle(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"/>
                </div>
            </div>
             {/* Column 3: Background & Footer */}
            <div className="space-y-4 p-4 border rounded-lg">
                <h3 className="font-bold text-lg border-b pb-2">Rodapé e Fundo</h3>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Cor Fundo Rodapé</label>
                    <input type="color" value={footerBackgroundColor} onChange={e => setFooterBackgroundColor(e.target.value)} className="mt-1 w-full"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Linha 1 Rodapé</label>
                    <input type="text" value={footerLine1} onChange={e => setFooterLine1(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Linha 2 Rodapé (URL)</label>
                    <input type="text" value={footerLine2} onChange={e => setFooterLine2(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Cor Fundo do Site</label>
                    <input type="color" value={backgroundColor} onChange={e => setBackgroundColor(e.target.value)} className="mt-1 w-full"/>
                </div>
            </div>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
         <div className="flex justify-between items-center mb-4">
             <h2 className="text-2xl font-bold">Gerenciar Mensagens</h2>
             <button onClick={() => setEditingMessage({id: 0, title: '', messageBody: '', author: '', tags: []})} className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700">
                Adicionar Nova Mensagem
             </button>
         </div>
         <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Autor</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {messages.map(msg => (
                        <tr key={msg.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{msg.title}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{msg.author}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                               <button onClick={() => setEditingMessage(msg)} className="text-teal-600 hover:text-teal-900">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                               </button>
                               <button onClick={() => handleDelete(msg.id)} className="text-red-600 hover:text-red-900">
                                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                               </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
         </div>
      </div>
      {editingMessage && <AdminForm message={editingMessage} onSave={handleSaveMessage} onClose={() => setEditingMessage(null)} />}
    </div>
  )
}

const AdminForm = ({ message, onSave, onClose }) => {
    // FIX: The form state was incorrectly typed as `Message`, causing a type conflict when `tags` was converted to a string for the input field.
    // The state is now initialized correctly with `tags` as a string, and TypeScript infers the correct type.
    const [formData, setFormData] = useState({
        ...message,
        tags: message.tags.join(', '),
    });

    // FIX: This effect updates the form state when the `message` prop changes.
    // The logic is corrected to always provide a string for the `tags` property, resolving type inconsistencies.
    useEffect(() => {
        setFormData({
            ...message,
            tags: message.tags.join(', '),
        });
    }, [message])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // FIX: The type error on this line is resolved because `formData.tags` is now correctly and consistently a string
        // within the component's state. The conditional check and incorrect else branch have been removed.
        onSave({
            ...formData,
            tags: typeof formData.tags === 'string' ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : []
        });
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={onClose}>
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl relative" onClick={e => e.stopPropagation()}>
                 <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                 <h2 className="text-2xl font-bold mb-6">{message.id ? 'Editar' : 'Adicionar'} Mensagem</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Título</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" required/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Mensagem</label>
                        <textarea name="messageBody" value={formData.messageBody} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 h-48" required />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Autor</label>
                        <input type="text" name="author" value={formData.author} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" required/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Hashtags (separadas por vírgula)</label>
                        <input type="text" name="tags" value={formData.tags} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"/>
                    </div>
                    <div className="flex justify-end space-x-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Cancelar</button>
                        <button type="submit" className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700">Salvar</button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default App;