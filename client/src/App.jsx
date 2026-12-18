import React, { Suspense, lazy, useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { ServerUrl } from "./config";
import { setUserData } from "./redux/userSlice";
import Home from "./pages/Home";
import Auth from "./pages/Auth";

const InterviewPage = lazy(() => import("./pages/InterviewPage"));
const InterviewHistory = lazy(() => import("./pages/InterviewHistory"));
const Pricing = lazy(() => import("./pages/Pricing"));
const InterviewReport = lazy(() => import("./pages/InterviewReport"));

function PageLoader() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-app"
      role="status"
      aria-busy="true"
    >
      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-primary" />
        Loading...
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-6 text-fg">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-text">
          Error 404
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}

function RequireAuth({ user, checking, children }) {
  const location = useLocation();

  if (checking) return <PageLoader />;

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return children;
}

function AuthRoute({ user, checking }) {
  const location = useLocation();

  if (checking) return <PageLoader />;

  if (user) {
    const target = location.state?.from?.pathname || "/";
    return <Navigate to={target} replace />;
  }

  return <Auth />;
}

function App() {
  const dispatch = useDispatch();
  const userData = useSelector((state) => state.user.userData);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(`${ServerUrl}/api/user/current-user`, {
          withCredentials: true,
        });
        dispatch(setUserData(result.data));
      } catch (error) {
        const status = error?.response?.status;

        // 400/401 simply mean "not signed in".
        if (status !== 400 && status !== 401) {
          console.error(error);
        }

        dispatch(setUserData(null));
      } finally {
        setChecking(false);
      }
    };

    getUser();
  }, [dispatch]);

  const protect = (element) => (
    <RequireAuth user={userData} checking={checking}>
      {element}
    </RequireAuth>
  );

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/auth"
          element={<AuthRoute user={userData} checking={checking} />}
        />
        <Route path="/interview" element={protect(<InterviewPage />)} />
        <Route path="/history" element={protect(<InterviewHistory />)} />
        <Route path="/pricing" element={protect(<Pricing />)} />
        <Route path="/report/:id" element={protect(<InterviewReport />)} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

// Temporary compatibility export. Remove after all files import from "./config".
export { ServerUrl };

export default App;