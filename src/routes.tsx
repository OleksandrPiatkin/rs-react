import type { RouteObject } from 'react-router';
import { RootError } from './layouts/RootError';
import { App } from './App';
import { AboutPage } from './pages/AboutPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <App />,
    errorElement: <RootError />,
    children: [
      {
        index: true,
        element: <div>card</div>,
      },
      {
        path: '*',
        element: <div>404 Not Found</div>,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
    ],
  },
];
