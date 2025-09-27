// Este arquivo ajuda o TypeScript a entender os módulos que são carregados via CDN (no index.html)
// em vez de serem instalados no node_modules. Isso evita erros de compilação.

declare module '@supabase/supabase-js';
declare module '@supabase/auth-ui-react';
declare module '@supabase/auth-ui-shared';