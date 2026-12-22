import type { RouteObject } from 'react-router';
import { RootError } from './layouts/RootError';
import { App } from './App';
import { AboutPage } from './pages/AboutPage';
import { CatalogList } from './catalog/CatalogList';
import { ListError } from './catalog/ListError';
import { listLoader } from './catalog/ListLoader';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <App />,
    errorElement: <RootError />,
    children: [
      {
        loader: listLoader,
        element: <CatalogList />,
        errorElement: <ListError />,
        children: [
          {
            index: true,
          },
          {
            path: 'details/:id',
            element: <div>details</div>,
          },
        ],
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
