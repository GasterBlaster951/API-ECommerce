import React from 'react';

interface LoginProps {
  username: string;
  password:  string;
  loginError: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const Login: React.FC<LoginProps> = ({ username, password, loginError, onUsernameChange, onPasswordChange, onSubmit }) => {
  return (
    <div className="login-container">
      <form className="login-form" onSubmit={onSubmit}>
        <h2>Login</h2>
        <p>Use <strong>johnd</strong> e <strong>m38rmF$</strong> para testar.</p>
        <input
          type="text"
          placeholder="Usuário"
          value={username}
          onChange={(e) => onUsernameChange(e.target.value)}
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
        />
        <button type="submit">Entrar</button>
        {loginError && <p className="login-error">{loginError}</p>}
      </form>
    </div>
  );
};

export default Login;