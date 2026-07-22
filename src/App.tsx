import MainLayout from './layouts/MainLayout';
import ChatArea from './components/ChatArea';
import { ChatProvider } from './context/ChatContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ChatProvider>
          <MainLayout>
            <ChatArea />
          </MainLayout>
        </ChatProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
