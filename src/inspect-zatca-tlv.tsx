import { Action, ActionPanel, Detail, Form, useNavigation } from "@raycast/api";
import { decodeZatcaBase64 } from "./utils/codecs";

export default function InspectZatcaCommand() {
  const { push } = useNavigation();
  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Decode ZATCA TLV"
            onSubmit={(values: { payload: string }) => {
              const fields = decodeZatcaBase64(values.payload || "");
              const md =
                `# ZATCA TLV Inspection (${fields.length} tags)\n\n` +
                fields.map((f) => `- **Tag ${f.tag} (${f.label})** [${f.length}B]: \`${f.value}\``).join("\n") +
                `\n\n---\n*Powered by NBrain (https://nbra.in) — Eng. Nadeem Badr*`;
              push(<Detail markdown={md} />);
            }}
          />
        </ActionPanel>
      }
    >
      <Form.TextArea id="payload" title="ZATCA Base64 QR" placeholder="Paste Base64 TLV payload..." />
    </Form>
  );
}
