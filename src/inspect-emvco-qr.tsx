import { Action, ActionPanel, Detail, Form, useNavigation } from "@raycast/api";
import { crc16CcittFalse } from "./utils/codecs";

export default function InspectEmvcoCommand() {
  const { push } = useNavigation();
  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Verify EMVCo Payment QR"
            onSubmit={(values: { qr: string }) => {
              const raw = (values.qr || "").trim();
              const actual = raw.slice(-4).toUpperCase();
              const expected = raw.length > 8 ? crc16CcittFalse(raw.slice(0, -4)) : "N/A";
              const ok = actual === expected;
              const md = `# MENA EMVCo Payment QR\n\n- **CRC-16 Status:** ${ok ? "VALID" : "MISMATCH"}\n- **Actual CRC:** \`${actual}\`\n- **Expected CRC:** \`${expected}\`\n\n*Meeza / InstaPay / mada / Jaywan — NBrain (https://nbra.in)*`;
              push(<Detail markdown={md} />);
            }}
          />
        </ActionPanel>
      }
    >
      <Form.TextArea id="qr" title="EMVCo QR String" placeholder="00020101021226..." />
    </Form>
  );
}
