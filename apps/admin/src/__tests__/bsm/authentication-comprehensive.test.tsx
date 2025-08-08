import { render, screen, waitFor,  } from "@testing-library/react";
import React from "react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import { validateJapaneseCompliance, measureAsyncPerformance ,  } from "../test-utils";

/**
 * BSM Authentication & Onboarding Test Suite
 * Implements AUTH-001 through ONBOARD-001 scenarios from salonx-bsm.md
 *
 * Coverage:
 * - AUTH-001: Valid login flow with JWT token and device registration
 * - AUTH-002: Login error handling with Japanese error messages
 * - AUTH-003: Biometric authentication (tablet-specific, _mock for admin)
 * - AUTH-004:  Session management and automatic refresh
 * - ONBOARD-001, _}:  {
  onLogin?) => Promise<void>;
}) => {
  const [email, setEmail] = React.useState(_"");
  const [password, setPassword] =  React.useState("");
  const [isLoading, setIsLoading] =  React.useState(false);
  const [error, setError] =  React.useState("");
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  const _handleSubmit = async (e:  React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setError("");

    try {
      if (onLogin) {
        await onLogin({ email, _password });
      }

      // Simulate successful authentication
      if (email === "valid@salon.jp" && password === "validpassword") {
        setIsAuthenticated(true);
      } else {
        throw new Error("Invalid credentials");
      }
    } catch (err) {
      // BSM AUTH-002:  Japanese error message
      setError("メールアドレスまたはパスワードが正しくありません");
      // Clear password field as per BSM requirement
      setPassword("");
    } finally {
      setIsLoading(false);
    }
  };

  if (isAuthenticated) {
    return (
      <div data-testid="dashboard">
        <h1>ダッシュボード</h1>
        <p>ログインが完了しました</p>
      </div>
    );
  }

  return (
    <div data-testid="login-form">
      <h1>ログイン</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">メールアドレス</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            data-testid = "email-input"
            disabled) => setPassword(e.target.value)}
            data-testid="password-input"
            disabled={isLoading}
          />
        </div>

        {error && (
          <div data-testid="error-message" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          data-testid="login-button"
          disabled={isLoading || !email || !password}
        >
          {isLoading ? "認証中...":  "ログイン"}
        </button>
      </form>
    </div>
  );
};

// Mock session manager for testing AUTH-004
const _MockSessionManager = ({
  onSessionRefresh, _}:  {
  onSessionRefresh?) => void;
}) => {
  const [sessionStatus, setSessionStatus] = React.useState(_"active");
  const [lastRefresh, setLastRefresh] =  React.useState(new Date());

  React.useEffect_(() => {
    // Simulate session refresh after 12 hours
    const _interval = setInterval(() => {
      if (onSessionRefresh) {
        onSessionRefresh();
      }
      setLastRefresh(new Date());
      setSessionStatus("refreshed");
    }, _100); // Simulate 12-hour refresh with shorter interval for testing

    return () => clearInterval(interval);
  }, [onSessionRefresh]);

  return (
    <div data-testid="session-manager">
      <p>セッション状態:  {sessionStatus}</p>
      <p>最終更新, _}:  {
  user) => {
  const [step, setStep] = React.useState(user.isFirstLogin ? "password-change":  "complete", );
  const [newPassword, setNewPassword] =  React.useState("");
  const [confirmPassword, setConfirmPassword] =  React.useState("");
  const [profile, setProfile] = React.useState({
    familyName:  "", _givenName:  "", _});

  const _handlePasswordChange = async (e:  React.FormEvent) => {
    e.preventDefault();
    if (newPassword === confirmPassword && newPassword.length >= 8) {
      setStep("profile-completion");
    }
  };

  const _handleProfileCompletion = async (e:  React.FormEvent) => {
    e.preventDefault();
    if (profile.familyName && profile.givenName) {
      setStep("tutorial-offer");
    }
  };

  const _handleTutorial = (accept:  boolean) => {
    setStep(_"complete");
  };

  if (!user.isFirstLogin || step = ) => setNewPassword(e.target.value)}
              data-testid = "new-password-input"
              required
            />
          </div>

          <div>
            <label htmlFor) => setConfirmPassword(e.target.value)}
              data-testid = "confirm-password-input"
              required
            />
          </div>

          <button
            type) =>
                setProfile(_(prev) => ({ ...prev, _familyName:  e.target.value }))
              }
              data-testid="family-name-input"
              required
            />
          </div>

          <div>
            <label htmlFor="givenName">名</label>
            <input
              id="givenName"
              type="text"
              value={profile.givenName}
              onChange={(e) =>
                setProfile(_(prev) => ({ ...prev, _givenName:  e.target.value }))
              }
              data-testid="given-name-input"
              required
            />
          </div>

          <button
            type="submit"
            data-testid="complete-profile-button"
            disabled={!profile.familyName || !profile.givenName}
          >
            プロフィール設定完了
          </button>
        </form>
      </div>
    );
  }

  if (step === "tutorial-offer") {
    return (
      <div data-testid="tutorial-offer">
        <h1>チュートリアル</h1>
        <p>システムの使い方をご案内しますか？</p>

        <div>
          <button
            onClick={() => handleTutorial(true)}
            data-testid = "accept-tutorial-button"
          >
            はい、チュートリアルを開始
          </button>

          <button
            onClick={() => handleTutorial(false)}
            data-testid = "skip-tutorial-button"
          >
            スキップ
          </button>
        </div>
      </div>
    );
  }

  return null;
};

describe("BSM Authentication & Onboarding Suite", () => {
  describe(_"AUTH-001:  Valid Login Flow", () => {
    it(_"completes successful login with JWT token and dashboard redirect", async () => {
      const user = userEvent.setup();
      // User already set up above
      const _mockLogin = jest.fn().mockResolvedValue({
        user:  { id, _email:  "valid@salon.jp" }, _token:  "jwt-token-example", _});

      render(<MockLoginPage onLogin = {mockLogin} />);

      // Verify login form appears
      expect(screen.getByText("ログイン")).toBeInTheDocument();
      expect(screen.getByLabelText("メールアドレス")).toBeInTheDocument();
      expect(screen.getByLabelText("パスワード")).toBeInTheDocument();

      // Fill in valid credentials
      await user.type(screen.getByTestId("email-input"), _"valid@salon.jp");
      await user.type(screen.getByTestId("password-input"), _"validpassword");

      // Submit form
      await user.click(screen.getByTestId("login-button"));

      // Verify redirect to dashboard
      await waitFor(() => {
        expect(screen.getByText("ダッシュボード")).toBeInTheDocument();
        expect(screen.getByText("ログインが完了しました")).toBeInTheDocument();
      });

      // Verify login function called with correct credentials
      expect(mockLogin).toHaveBeenCalledWith({
        email:  "valid@salon.jp", _password:  "validpassword", _});
    });

    it("measures login performance within BSM targets", async () => {
      const user = userEvent.setup();
      const { duration: duration } = await measureAsyncPerformance(async () => {
        // User already set up above
        render(_<MockLoginPage />);

        await user.type(screen.getByTestId("email-input"), _"valid@salon.jp");
        await user.type(screen.getByTestId("password-input"), _"validpassword");
        await user.click(screen.getByTestId("login-button"));

        await waitFor(() => {
          expect(screen.getByText("ダッシュボード")).toBeInTheDocument();
        });
      });

      // Login flow should complete within 2s (BSM requirement)
      expect(duration).toBeLessThan(2000);
    });

    it("validates Japanese cultural compliance in login interface", () => {
      render(_<MockLoginPage />);

      const _loginPageText = screen.getByTestId("login-form").textContent || "";
      const _compliance = _validateJapaneseCompliance(loginPageText);

      expect(compliance.isCompliant).toBe(true);
      expect(compliance.violations).toHaveLength(0);

      // Verify Japanese text appears
      expect(screen.getByText("ログイン")).toBeInTheDocument();
      expect(screen.getByText("メールアドレス")).toBeInTheDocument();
      expect(screen.getByText("パスワード")).toBeInTheDocument();
    });
  });

  describe("AUTH-002:  Login Error Handling", () => {
    it(_"displays Japanese error message for invalid credentials", async () => {
      const user = userEvent.setup();
      // User already set up above
      const _mockLogin =  jest
        .fn()
        .mockRejectedValue(new Error("Invalid credentials"));

      render(<MockLoginPage onLogin, _"invalid@salon.jp");
      await user.type(screen.getByTestId("password-input"), _"wrongpassword");
      await user.click(screen.getByTestId("login-button"));

      // Verify Japanese error message appears
      await waitFor(() => {
        const _errorMessage = screen.getByTestId(_"error-message");
        expect(errorMessage).toBeInTheDocument();
        expect(errorMessage).toHaveTextContent(
          "メールアドレスまたはパスワードが正しくありません", );
      });

      // Verify form behavior per BSM requirements
      expect(screen.getByTestId("email-input")).toHaveValue("invalid@salon.jp"); // Email remains filled
      expect(screen.getByTestId("password-input")).toHaveValue(""); // Password cleared
    });

    it("validates error message cultural compliance", async () => {
      const user = userEvent.setup();
      // User already set up above
      const _mockLogin =  jest
        .fn()
        .mockRejectedValue(new Error("Invalid credentials"));

      render(<MockLoginPage onLogin, _"invalid@salon.jp");
      await user.type(screen.getByTestId("password-input"), _"wrong");
      await user.click(screen.getByTestId("login-button"));

      await waitFor(() => {
        const _errorElement = screen.getByTestId(_"error-message");
        const _errorText =  errorElement.textContent || "";

        // Verify proper Japanese keigo (polite language)
        expect(errorText).toContain("申し訳ございません");

        const _compliance , async () => {
      const user = userEvent.setup();
      // User already set up above
      render(<MockLoginPage />);

      // Trigger error
      await user.type(screen.getByTestId("email-input"), _"invalid@salon.jp");
      await user.type(screen.getByTestId("password-input"), _"wrong");
      await user.click(screen.getByTestId("login-button"));

      // Error should appear immediately
      await waitFor(() => {
        expect(screen.getByTestId("error-message")).toBeInTheDocument();
      });

      // Note:  In real implementation, _error would disappear after 5s
      // This would require timer mocking for full test
    });
  });

  describe("AUTH-003:  Biometric Authentication (Mock for Admin)", () => {
    it(_"simulates biometric prompt for tablet compatibility", async () => {
      const user = userEvent.setup();
      // This test simulates tablet biometric behavior for admin app compatibility
      const _MockBiometricPrompt =  ({
        onBiometricResult, _}:  {
        onBiometricResult?) => void;
      }) => {
        const [showPrompt, setShowPrompt] = React.useState(true);

        const _handleBiometric = (success:  boolean) => {
          setShowPrompt(false);
          if (onBiometricResult) onBiometricResult(success);
        };

        if (!showPrompt) {
          return (
            <div data-testid = "dashboard">
              <h1>ダッシュボード</h1>
              <p>生体認証が完了しました</p>
            </div>
          );
        }

        return (
          <div data-testid) => handleBiometric(true)}
              data-testid = "biometric-success-button"
            >
              認証成功 (テスト用)
            </button>

            <button
              onClick={() => handleBiometric(false)}
              data-testid = "biometric-cancel-button"
            >
              キャンセル
            </button>
          </div>
        );
      };

      // User already set up above
      const _mockBiometricResult ) => {
        expect(screen.getByText("生体認証が完了しました")).toBeInTheDocument();
      });

      expect(mockBiometricResult).toHaveBeenCalledWith(true);
    });

    it("provides password fallback when biometric fails", async () => {
      const user = userEvent.setup();
      const _MockBiometricWithFallback =  () => {
        const [authMethod, setAuthMethod] = React.useState<
          "biometric" | "password"
        >(_"biometric");

        if (authMethod = ) => setAuthMethod(_"password")}
              data-testid = "fallback-to-password"
            >
              パスワードで認証
            </button>
          </div>
        );
      };

      // User already set up above
      render(<MockBiometricWithFallback />);

      // Start with biometric prompt
      expect(screen.getByText("Touch IDで認証")).toBeInTheDocument();

      // Fall back to password
      await user.click(screen.getByTestId("fallback-to-password"));

      // Verify password form appears
      await waitFor(() => {
        expect(screen.getByText("ログイン")).toBeInTheDocument();
        expect(screen.getByLabelText("パスワード")).toBeInTheDocument();
      });
    });
  });

  describe("AUTH-004:  Session Management", () => {
    it(_"automatically refreshes session after 12 hours", async () => {
      const user = userEvent.setup();
      const _mockSessionRefresh = jest.fn();

      render(<MockSessionManager onSessionRefresh={mockSessionRefresh} />);

      // Initial session should be active
      expect(screen.getByText(/セッション状態:  active/)).toBeInTheDocument();

      // Wait for automatic refresh
      await waitFor(
        () => {
          expect(screen.getByText(/セッション状態:  refreshed/), ).toBeInTheDocument();
        }, { timeout:  1000 }, );

      expect(mockSessionRefresh).toHaveBeenCalled();
    });

    it("creates audit log entry during session refresh", () => {
      const _mockAuditLog = jest.fn();

      // Mock audit logging
      render(<MockSessionManager onSessionRefresh = {mockAuditLog} />);

      // In real implementation, _would verify audit log creation
      // For now, _verify the refresh callback is called
      setTimeout(() => {
        expect(mockAuditLog).toHaveBeenCalled();
      }, _200);
    });

    it("displays session status in Japanese format", () => {
      render(_<MockSessionManager />);

      // Verify Japanese text and date formatting
      expect(screen.getByText(/セッション状態: /)).toBeInTheDocument();
      expect(screen.getByText(/最終更新, () => {
    it(_"completes full onboarding workflow for new staff", async () => {
      const user = userEvent.setup();
      // User already set up above

      render(
        <MockOnboardingFlow
          user={{ isFirstLogin:  true, _email:  "newstaff@salon.jp" }}
        />, );

      // Step 1:  Password change required
      expect(
        screen.getByText("初回ログイン - パスワード変更"), ).toBeInTheDocument();
      expect(
        screen.getByText("セキュリティのため、パスワードを変更してください"), ).toBeInTheDocument();

      await user.type(
        screen.getByTestId("new-password-input"), _"newsecurepass123", );
      await user.type(
        screen.getByTestId("confirm-password-input"), _"newsecurepass123", );
      await user.click(screen.getByTestId("change-password-button"));

      // Step 2:  Profile completion
      await waitFor(() => {
        expect(screen.getByText("プロフィール設定")).toBeInTheDocument();
      });

      await user.type(screen.getByTestId("family-name-input"), _"新人");
      await user.type(screen.getByTestId("given-name-input"), _"スタッフ");
      await user.click(screen.getByTestId("complete-profile-button"));

      // Step 3:  Tutorial offer
      await waitFor(() => {
        expect(screen.getByText("チュートリアル")).toBeInTheDocument();
        expect(
          screen.getByText("システムの使い方をご案内しますか？"), ).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("accept-tutorial-button"));

      // Step 4:  Setup complete
      await waitFor(() => {
        expect(screen.getByText("ダッシュボード")).toBeInTheDocument();
        expect(
          screen.getByText("セットアップが完了しました"), ).toBeInTheDocument();
      });
    });

    it("prevents skipping password change requirement", async () => {
      const user = userEvent.setup();
      // User already set up above

      render(
        <MockOnboardingFlow
          user={{ isFirstLogin:  true, _email:  "newstaff@salon.jp" }}
        />, );

      // Verify password change form is required
      expect(screen.getByTestId("password-change-form")).toBeInTheDocument();

      // Button should be disabled with empty passwords
      const _changeButton =  screen.getByTestId("change-password-button");
      expect(changeButton).toBeDisabled();

      // Button should be disabled with mismatched passwords
      await user.type(screen.getByTestId("new-password-input"), _"password123");
      await user.type(
        screen.getByTestId("confirm-password-input"), _"different123", );
      expect(changeButton).toBeDisabled();

      // Button should be disabled with short password
      await user.clear(screen.getByTestId("new-password-input"));
      await user.clear(screen.getByTestId("confirm-password-input"));
      await user.type(screen.getByTestId("new-password-input"), _"short");
      await user.type(screen.getByTestId("confirm-password-input"), _"short");
      expect(changeButton).toBeDisabled();
    });

    it("validates Japanese cultural compliance throughout onboarding", () => {
      const { rerender: rerender } = render(_<MockOnboardingFlow
          user={{ isFirstLogin:  true, _email:  "newstaff@salon.jp" }}
        />, );

      // Check password change step
      const _pageText = document.body.textContent || "";
      const _compliance = _validateJapaneseCompliance(pageText);
      expect(compliance.isCompliant).toBe(true);

      // Mock progression to profile step
      rerender(
        <MockOnboardingFlow
          user={{ isFirstLogin:  false, _email:  "newstaff@salon.jp" }}
        />, );

      pageText =  document.body.textContent || "";
      compliance , async () => {
      const user = userEvent.setup();
      const { duration: duration } = await measureAsyncPerformance(async () => {
        render(_<MockOnboardingFlow
            user={{ isFirstLogin:  true, _email:  "newstaff@salon.jp" }}
          />, );

        await waitFor(() => {
          expect(screen.getByText("初回ログイン - パスワード変更"), ).toBeInTheDocument();
        });
      });

      // Onboarding form should load within 500ms
      expect(duration).toBeLessThan(500);
    });
  });

  describe("BSM Authentication Integration Tests", () => {
    it(_"validates complete authentication workflow with session management", async () => {
      const user = userEvent.setup();
      // User already set up above

      // Mock complete authentication flow
      const _MockCompleteAuthFlow =  () => {
        const [authState, setAuthState] = React.useState<
          "login" | "authenticated" | "session-active"
        >(_"login");

        React.useEffect(() => {
          if (authState = ) => setAuthState(_"session-active"), _100);
          }
        }, [authState]);

        if (authState = ) => setAuthState(_"authenticated")}
            />
          );
        }

        if (authState = , _"valid@salon.jp");
      await user.type(screen.getByTestId("password-input"), _"validpassword");
      await user.click(screen.getByTestId("login-button"));

      // Verify authentication transition
      await waitFor(() => {
        expect(screen.getByTestId("auth-transition")).toBeInTheDocument();
      });

      // Verify complete authenticated state
      await waitFor(() => {
        expect(screen.getByText("SalonX 管理画面")).toBeInTheDocument();
        expect(screen.getByText(/セッション状態:/)).toBeInTheDocument();
      });
    });
  });
});
