'use client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'remixicon/fonts/remixicon.css'; 
import 'react-calendar/dist/Calendar.css';
import "swiper/css";
import "swiper/css/bundle";
import 'react-datetime-picker/dist/DateTimePicker.css';
import 'react-phone-number-input/style.css';
import 'react-calendar/dist/Calendar.css';
import 'react-clock/dist/Clock.css';
import 'react-tabs/style/react-tabs.css';
import 'ckeditor5/ckeditor5.css';
 
// Styles
import "@/styles/style.css";
import "@/styles/left-sidebar-menu.css";
import "@/styles/admin-theme.css";
import "@/styles/auth-theme.css";
import "@/styles/popup-theme.css";
import "@/styles/navigation-tree.css";
import "@/styles/admin-tables.css";
import "vanillajs-datepicker/css/datepicker-bs5.min.css";
import "@/styles/datepicker.css";

import LayoutProvider from '@/providers/LayoutProvider';
import SessionSync from '@/providers/SessionSync';
import { store } from '@/redux/store';
import { Provider } from 'react-redux';
import { SessionProvider } from 'next-auth/react';
import { MetadataProvider } from '@/context/MetadataContext';
import { AuthProvider } from '@/context/AuthContext';

export default function RootLayout({ children }) {  
  return (
    <div className="readex-app" data-bs-theme="light">
        <SessionProvider basePath="/manage/api/auth">
          <Provider store={store}>
            <MetadataProvider>
              <SessionSync />
              <AuthProvider>
                <LayoutProvider>
                    { children }
                </LayoutProvider>
              </AuthProvider>
            </MetadataProvider>
          </Provider>
        </SessionProvider>
    </div>
  );
}
