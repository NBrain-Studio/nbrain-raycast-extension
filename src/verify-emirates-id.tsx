import { Action, ActionPanel, Detail, Form, useNavigation } from "@raycast/api";
import { verifyEmiratesId } from "./utils/codecs";

export default function VerifyEmiratesIdCommand() {
  const { push } = useNavigation();
  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Validate Emirates ID"
            onSubmit={(values: { eid: string }) => {
              const r = verifyEmiratesId(values.eid || "");
              const md = `# UAE Emirates ID Check\n\n- **Formatted:** \`${r.formatted}\`\n- **Luhn Valid:** ${r.valid ? "YES" : "NO"}\n- **Expected Check Digit:** \`${r.expectedCheckDigit}\`\n\n*NABIDH / Malaffi / Riayati — NBrain (https://nbra.in)*`;
              push(<Detail markdown={md} />);
            }}
          />
        </ActionPanel>
      }
    >
      <Form.TextField id="eid" title="UAE Emirates ID" placeholder="784-1988-1234567-..." />
    </Form>
  );
}
