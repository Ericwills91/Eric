import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/slices/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password');
  const { status, error } = useSelector((s) => s.auth);

  return (
    <div className="max-w-sm mx-auto p-6">
      <h2 className="text-xl font-semibold mb-4">Staff Login</h2>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); dispatch(login({ email, password })); }}>
        <input className="w-full border rounded px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full border rounded px-3 py-2" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button disabled={status==='loading'} className="w-full bg-blue-600 text-white rounded px-3 py-2">{status==='loading'?'Logging in...':'Login'}</button>
      </form>
    </div>
  );
}
