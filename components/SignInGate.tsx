'use client';

import OAuthSignInButtons from '@/components/OAuthSignInButtons';
import type { Lang } from '@/types';

export default function SignInGate({
  lang,
  callbackPath,
  prompt,
}: {
  lang: Lang;
  callbackPath: string;
  prompt: string;
}) {
  return (
    <div className="mx-auto w-full max-w-md space-y-4 rounded-xl border border-[#d9e4e4] bg-white p-6">
      <p className="text-base text-[#082a2c]">{prompt}</p>
      <OAuthSignInButtons lang={lang} callbackUrl={callbackPath} layout="stack" theme="surface" />
    </div>
  );
}