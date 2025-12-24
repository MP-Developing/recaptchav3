'use client';
// Indica que este componente roda no navegador (necessário para usar window, eventos e reCAPTCHA)

import { useState } from 'react';
// Hook do React para controlar estados como loading e mensagens

// Declaração global para informar ao TypeScript que o objeto grecaptcha existe no window
declare global {
  interface Window {
    grecaptcha: any;
  }
}

export default function LoginPage() {
  // Estado para controlar o loading do botão
  const [loading, setLoading] = useState(false);

  // Estado para mostrar mensagens de erro ou sucesso
  const [message, setMessage] = useState('');

  // Função chamada quando o formulário é enviado
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    // Impede o comportamento padrão do formulário (recarregar a página)
    e.preventDefault();

    // Ativa o loading e limpa mensagens anteriores
    setLoading(true);
    setMessage('');

    // Referência ao formulário
    const form = e.currentTarget;

    // Captura os valores digitados pelo usuário
    const username = (form.username as HTMLInputElement).value;
    const password = (form.password as HTMLInputElement).value;

    // Verifica se o script do reCAPTCHA foi carregado corretamente
    if (!window.grecaptcha) {
      setMessage('reCAPTCHA não carregado');
      setLoading(false);
      return;
    }

    // Garante que o reCAPTCHA está pronto antes de executar
    window.grecaptcha.ready(async () => {
      try {
        // Gera o token do reCAPTCHA usando a site key e a action "login"
        const token = await window.grecaptcha.execute(
          process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
          { action: 'login' }
        );

        // Envia os dados do formulário + token para o backend NestJS
        const res = await fetch('http://localhost:3001/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username,        // Usuário digitado
            password,        // Senha digitada
            recaptchaToken: token, // Token gerado pelo reCAPTCHA
          }),
        });

        // Lê a resposta do backend
        const data = await res.text();

        // Mostra a mensagem retornada pela API
        setMessage(data);
      } catch (err) {
        // Caso ocorra qualquer erro no envio ou execução
        setMessage('Erro ao enviar formulário');
      } finally {
        // Desativa o loading independentemente do resultado
        setLoading(false);
      }
    });
  }

  return (
    // Container centralizado na tela
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
      {/* Formulário de login */}
      <form
        onSubmit={handleSubmit} // Liga o submit à função handleSubmit
        className="w-full max-w-sm space-y-6 rounded-xl bg-white p-8 shadow dark:bg-zinc-900"
      >
        {/* Título do formulário */}
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Login
        </h1>

        {/* Campo de usuário */}
        <input
          name="username"
          placeholder="Usuário"
          required
          className="w-full rounded-md border border-zinc-300 bg-transparent px-4 py-2 text-zinc-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:text-zinc-50"
        />

        {/* Campo de senha */}
        <input
          type="password"
          name="password"
          placeholder="Senha"
          required
          className="w-full rounded-md border border-zinc-300 bg-transparent px-4 py-2 text-zinc-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:text-zinc-50"
        />

        {/* Botão de envio */}
        <button
          type="submit"
          disabled={loading} // Desabilita enquanto está validando
          className="w-full rounded-md bg-blue-600 py-2 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Validando...' : 'Entrar'}
        </button>

        {/* Mensagem de retorno (erro ou sucesso) */}
        {message && (
          <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
