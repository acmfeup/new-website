import type { Metadata } from "next";
import FeedbackForm from "@/components/hub/FeedbackForm";

export const metadata: Metadata = {
  title: "Formulário de reclamação | ACM FEUP",
};

export default function FeedbackPage() {
  return (
    <div lang="pt-PT" className="space-y-8">
      <h1 className="text-3xl font-semibold">
        Formulário de reclamação para membros do ACM
      </h1>
      <p>
        Este é um formulário anónimo para os membros do ACM colocarem qualquer
        problema que tenham
      </p>
      <FeedbackForm />
    </div>
  );
}
