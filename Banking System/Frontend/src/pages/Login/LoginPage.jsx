import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, getRoleHomeRoute } from '../../utils/formatters';

export default function LoginPage() {
  const { isAuthenticated, user, isLoggingIn, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomeRoute(user.role)} replace />;
  }

  const validate = () => {
    const errors = {};
    if (!username.trim()) {
      errors.username = 'Username is required.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!validate() || isLoggingIn) return;

    try {
      const authenticatedUser = await login({
        username: username.trim(),
        password,
      });
      showToast({
        type: 'success',
        title: 'Welcome back',
        message: `Signed in as ${authenticatedUser.username}.`,
      });
      navigate(getRoleHomeRoute(authenticatedUser.role), { replace: true });
    } catch (err) {
      setSubmitError(
        extractErrorMessage(err, 'Unable to sign in. Please verify your credentials.')
      );
    }
  };

  return (
    <div className="login-split-wrapper">
      {/* Left Banking Visual Panel */}
      <section className="login-brand-panel" aria-label="PayTabs Banking Overview">
        <div className="login-brand-grid" />

        <div className="position-relative">
          <BrandLogo variant="light" />
        </div>

        <div className="position-relative my-auto py-4" style={{ maxWidth: 460 }}>
          <span
            className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill small fw-medium mb-4"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              color: '#E2E8F0',
            }}
          >
            <ShieldCheck size={15} />
            <span>Enterprise Transaction &amp; Card Portal</span>
          </span>

          <h1 className="fw-bold mb-3" style={{ fontSize: '2.15rem', lineHeight: 1.2 }}>
            Secure card operations and real-time ledger visibility.
          </h1>
          <p className="mb-4" style={{ color: 'rgba(255, 255, 255, 0.76)', fontSize: '1rem' }}>
            Monitor platform-wide settlement activity as a Super Admin or manage card balances and
            instant INR top-ups as a Customer.
          </p>

          <div className="row g-3 pt-2">
            <div className="col-6">
              <div
                className="p-3 rounded-3"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                <div className="small text-white-50 mb-1">Authentication</div>
                <div className="fw-semibold">Role-Based JWT</div>
              </div>
            </div>
            <div className="col-6">
              <div
                className="p-3 rounded-3"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                <div className="small text-white-50 mb-1">Settlement Currency</div>
                <div className="fw-semibold tabular-nums">INR (₹)</div>
              </div>
            </div>
          </div>
        </div>

        <div className="position-relative small" style={{ color: 'rgba(255, 255, 255, 0.55)' }}>
          PayTabs Technical Assessment &bull; Banking System Portal
        </div>
      </section>

      {/* Right Login Form Panel */}
      <section className="d-flex flex-column justify-content-center align-items-center p-4 p-md-5 bg-light">
        <div className="w-100" style={{ maxWidth: 420 }}>
          <div className="d-lg-none mb-4 text-center">
            <BrandLogo variant="dark" />
          </div>

          <div className="bank-card p-4 p-md-5 bg-white">
            <div className="mb-4">
              <h2 className="h4 fw-bold text-dark mb-1">Sign in to your account</h2>
              <p className="text-secondary small mb-0">
                Enter your assigned banking credentials to continue.
              </p>
            </div>

            {submitError ? (
              <div
                className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 small mb-3"
                role="alert"
              >
                <AlertCircle size={16} className="flex-shrink-0 mt-1" />
                <span>{submitError}</span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="login-username" className="form-label small fw-semibold text-dark">
                  Username
                </label>
                <div className="position-relative">
                  <User
                    size={16}
                    className="position-absolute top-50 translate-middle-y text-muted"
                    style={{ left: '0.85rem', pointerEvents: 'none' }}
                  />
                  <input
                    id="login-username"
                    type="text"
                    className={`form-control ${fieldErrors.username ? 'is-invalid' : ''}`}
                    style={{ paddingLeft: '2.45rem', height: 44 }}
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (fieldErrors.username) {
                        setFieldErrors((prev) => ({ ...prev, username: '' }));
                      }
                    }}
                    autoComplete="username"
                    disabled={isLoggingIn}
                  />
                  {fieldErrors.username ? (
                    <div className="invalid-feedback">{fieldErrors.username}</div>
                  ) : null}
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="login-password" className="form-label small fw-semibold text-dark">
                  Password
                </label>
                <div className="position-relative">
                  <Lock
                    size={16}
                    className="position-absolute top-50 translate-middle-y text-muted"
                    style={{ left: '0.85rem', pointerEvents: 'none' }}
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                    style={{ paddingLeft: '2.45rem', paddingRight: '2.75rem', height: 44 }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: '' }));
                      }
                    }}
                    autoComplete="current-password"
                    disabled={isLoggingIn}
                  />
                  <button
                    type="button"
                    className="btn btn-link p-0 position-absolute top-50 translate-middle-y text-secondary"
                    style={{ right: '0.85rem' }}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                  {fieldErrors.password ? (
                    <div className="invalid-feedback">{fieldErrors.password}</div>
                  ) : null}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-navy w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                style={{ height: 44 }}
                disabled={isLoggingIn}
              >
                {isLoggingIn ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
