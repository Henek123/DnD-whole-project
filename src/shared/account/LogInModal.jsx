import React from 'react'
import './styles/LogInModal.css'
import Login from './Login'
import Register from './Register'
import ResetPassword from './ResetPassword'
import { X } from 'lucide-react';


export default function LogInModal(props) {
    const {
        auth,
        setShowLogInModal,
        setUserUID,
        userUID
    } = props;
    const [mode, setMode] = React.useState('login');
    const [loginEmail, setLoginEmail] = React.useState('');
    const modalRef = React.useRef(null);

    React.useEffect(() => {
        const previouslyFocused = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                setShowLogInModal(false);
            } else if (event.key === 'Tab') {
                event.stopPropagation();
                const focusable = [...modalRef.current.querySelectorAll(
                    'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])'
                )].filter(element => element.getClientRects().length > 0);
                if (!focusable.length) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (!modalRef.current.contains(document.activeElement)) {
                    event.preventDefault();
                    (event.shiftKey ? last : first).focus();
                } else if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown, true);

        return () => {
            window.removeEventListener('keydown', handleKeyDown, true);
            document.body.style.overflow = previousOverflow;
            if (previouslyFocused && previouslyFocused.isConnected) previouslyFocused.focus();
        };
    }, [setShowLogInModal]);

    React.useEffect(() => {
        const target = userUID
            ? modalRef.current.querySelector('.close-btn')
            : modalRef.current.querySelector('input');
        if (target) target.focus();
    }, [mode, userUID]);

    React.useEffect(() => {
        if (!userUID) return undefined;
        const timeout = window.setTimeout(
            () => setShowLogInModal(false),
            1000
        );
        return () => window.clearTimeout(timeout);
    }, [userUID, setShowLogInModal]);

  return (
    <div className='login-container'>
        <div className='dimmed' onClick={() => setShowLogInModal(false)}></div>
        <div ref={modalRef} className='modal' role='dialog' aria-modal='true' aria-labelledby='auth-modal-title'>
            <div className='modal-header'>
                <div>
                    <h1 id='auth-modal-title'>{userUID ? 'You are logged in' :
                        mode === 'register' ? 'Create account' :
                        mode === 'reset' ? 'Reset password' : 'Welcome back'}</h1>
                    {!userUID && <p>{mode === 'register'
                        ? 'Create an account to use the toolkit.'
                        : mode === 'reset'
                            ? 'Enter your email and we’ll send you a reset link.'
                            : 'Log in to use your account across the toolkit.'}</p>}
                </div>
                <button type='button' className='close-btn' aria-label='Close' onClick={() => setShowLogInModal(false)}>
                    <X aria-hidden='true' />
                </button>
            </div>
            {userUID
                ? null
                : <>
                    {mode === 'register'
                        ? <Register
                            auth={auth}
                            setUserUID={setUserUID}
                            setShowLogInModal={setShowLogInModal}
                        />
                        : mode === 'reset'
                        ? <ResetPassword auth={auth} initialEmail={loginEmail} onBack={email => {
                            setLoginEmail(email);
                            setMode('login');
                        }} />
                        : <Login
                            auth={auth}
                            setUserUID={setUserUID}
                            setShowLogInModal={setShowLogInModal}
                            initialEmail={loginEmail}
                            onForgotPassword={email => {
                                setLoginEmail(email);
                                setMode('reset');
                            }}
                        />}
                    {mode !== 'reset' && <div className='modal-switch'>
                        <span>{mode === 'register' ? 'Already have an account?' : 'New here?'}</span>
                        <button type='button' className='switch-mode' onClick={() => setMode(mode === 'register' ? 'login' : 'register')}>
                            {mode === 'register' ? 'Log in' : 'Create account'}
                        </button>
                    </div>}
                </>}
        </div>
    </div>
  )
}
