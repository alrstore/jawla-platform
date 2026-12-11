/** الدخول / التسجيل — واجهة فقط في المرحلة 1.
 *  نسخة تجريبية: لا تُحفظ أي بيانات ولا يُنشأ أي حساب حقيقي.
 *  الجلسة محلية بالمتصفح لعرض لوحة التحكم، وتُستبدل بالدخول الحقيقي لاحقاً. */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';

export default function Auth() {
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'signup' ? 'signup' : 'login';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('اكتب بريداً صحيحاً');
      return;
    }
    if (password.length < 6) {
      setError('كلمة السر 6 أحرف على الأقل');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('اكتب اسمك');
      return;
    }
    // نسخة تجريبية: جلسة محلية فقط — لا إرسال ولا حفظ على خادم
    login(mode === 'signup' ? name.trim() : email.split('@')[0], email.trim());
    navigate('/dashboard');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card>
        <div className="mb-5 rounded-xl border border-brand-gold/40 bg-brand-gold/10 p-3 text-sm leading-7 text-brand-gold">
          نسخة تجريبية — الدخول هنا واجهة فقط: لا يُنشأ حساب حقيقي ولا تُرسل
          بياناتك لأي خادم. الجلسة محلية بمتصفحك لعرض لوحة التحكم.
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-white/5 p-1">
          <button
            onClick={() => setParams({ mode: 'login' })}
            className={`rounded-lg py-2.5 font-display font-black ${
              mode === 'login' ? 'bg-brand-gradient text-white' : 'text-muted'
            }`}
          >
            دخول
          </button>
          <button
            onClick={() => setParams({ mode: 'signup' })}
            className={`rounded-lg py-2.5 font-display font-black ${
              mode === 'signup' ? 'bg-brand-gradient text-white' : 'text-muted'
            }`}
          >
            إنشاء حساب
          </button>
        </div>

        <h1 className="font-display text-2xl font-black">
          {mode === 'login' ? 'أهلاً بعودتك' : 'أنشئ حسابك'}
        </h1>
        <p className="mt-2 text-sm leading-7 text-muted">
          {mode === 'login'
            ? 'ادخل لمتابعة ألعابك وفرقك ونتائجك.'
            : 'حساب واحد يفتح لك الألعاب والفرق والبطولات.'}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-sm font-black">
                الاسم
              </label>
              <input
                id="auth-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اسمك"
                className="w-full rounded-xl border border-surface bg-brand-night px-4 py-3 text-white placeholder:text-muted focus:border-brand-blue focus:outline-none"
              />
            </div>
          )}
          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-sm font-black">
              البريد الإلكتروني
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              dir="ltr"
              className="w-full rounded-xl border border-surface bg-brand-night px-4 py-3 text-white placeholder:text-muted focus:border-brand-blue focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-sm font-black">
              كلمة السر
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              dir="ltr"
              className="w-full rounded-xl border border-surface bg-brand-night px-4 py-3 text-white placeholder:text-muted focus:border-brand-blue focus:outline-none"
            />
          </div>
          {error && (
            <p className="rounded-xl bg-brand-red/15 px-4 py-2.5 text-sm font-black text-brand-red">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full py-3.5">
            {mode === 'login' ? 'دخول' : 'إنشاء الحساب'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
