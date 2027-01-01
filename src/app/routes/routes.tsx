import type { RouteObject } from 'react-router'
import { Navigate } from 'react-router'
import { AppLayout } from '../../components/layout/AppLayout'
import { AuthLayout } from '../../features/auth/components/AuthLayout'
import { AuthScreens } from '../../features/auth/components/AuthScreens'
import {
  GuestOrSignedOut,
  RequireAccount,
  RequireSession,
} from '../../features/auth/components/RouteGuards'
import { ProfilePage } from './ProfilePage'
import { AuthCallbackPage } from './AuthCallbackPage'
import { EditorPage } from './EditorPage'
import { EntryPage } from './EntryPage'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import { HomePage } from './HomePage'
import { JournalsPage } from './JournalsPage'
import { NotFoundPage } from './NotFoundPage'
import { RouteErrorPage } from './RouteErrorPage'
import { SetPasswordPage } from './SetPasswordPage'
import { SignInPage } from './SignInPage'
import { SignUpPage } from './SignUpPage'

export const routes: RouteObject[] = [
  {
    element: <AuthScreens />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <RequireSession />,
        children: [
          {
            path: '/',
            element: <AppLayout />,
            errorElement: <RouteErrorPage />,
            children: [
              { index: true, element: <HomePage /> },
              { path: 'journals', element: <JournalsPage /> },
              { path: 'journals/:date', element: <EntryPage /> },
              { path: 'new', element: <EditorPage /> },
              { path: 'profile', element: <ProfilePage /> },
              { path: 'account', element: <Navigate to="/profile" replace /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
      {
        element: <GuestOrSignedOut />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/sign-in', element: <SignInPage /> },
              { path: '/sign-up', element: <SignUpPage /> },
              { path: '/forgot-password', element: <ForgotPasswordPage /> },
            ],
          },
        ],
      },
      {
        element: <AuthLayout />,
        children: [{ path: '/auth/callback', element: <AuthCallbackPage /> }],
      },
      {
        element: <RequireAccount />,
        children: [
          {
            element: <AuthLayout />,
            children: [{ path: '/set-password', element: <SetPasswordPage /> }],
          },
        ],
      },
    ],
  },
]
