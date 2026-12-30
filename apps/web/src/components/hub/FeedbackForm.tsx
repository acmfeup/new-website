import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export default function FeedbackForm() {
  return (
    <form>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="pergunta-1">Pergunta 1</FieldLabel>
          <Input type="text" id="pergunta-1" name="pergunta-1" />
        </Field>

        <Field>
          <FieldLabel htmlFor="pergunta-2">Pergunta 2</FieldLabel>
          <Input type="text" id="pergunta-2" name="pergunta-2" />
        </Field>

        <Field>
          <FieldLabel htmlFor="motivo">Motivo de reclamação</FieldLabel>
          <Select id="motivo" name="motivo" required>
            <option value="">Escolha uma opção</option>
            <option value="prob1">Problema 1</option>
            <option value="prob2">Problema 2</option>
            <option value="prob3">Problema 3</option>
            <option value="outro">Outro</option>
          </Select>
        </Field>

        <Field>
          <FieldLabel htmlFor="outro">Outro motivo:</FieldLabel>
          <Input type="text" id="outro" name="outro" />
        </Field>

        <Field>
          <FieldLabel htmlFor="descricao">O que aconteceu?</FieldLabel>
          <textarea id="descricao" name="descricao" rows={6} required />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Email (opcional):</FieldLabel>
          <Input type="email" id="email" name="email" />
        </Field>

        {/* Disabled until messages are encrypted: a native submit would send them in plain text. */}
        <Button type="submit" disabled>
          Submeter reclamação
        </Button>
      </FieldGroup>
    </form>
  );
}
