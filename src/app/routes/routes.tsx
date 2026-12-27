import type { RouteObject } from 'react-router'
import { AppLayout } from '../../components/layout/AppLayout'
import { EditorPage } from './EditorPage'
import { EntryPage } from './EntryPage'
import { HomePage } from './HomePage'
import { JournalsPage } from './JournalsPage'
import { NotFoundPage } from './NotFoundPage'
import { RouteErrorPage } from './RouteErrorPage'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'journals', element: <JournalsPage /> },
      { path: 'journals/:date', element: <EntryPage /> },
      { path: 'new', element: <EditorPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
