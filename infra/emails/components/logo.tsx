import { theme } from "../theme";

const styles = {
  table: { width: "auto", borderCollapse: "collapse" },
  mark: { width: "43px", borderCollapse: "collapse" },
  top: {
    width: "30px",
    height: "15px",
    background: theme.color.accent,
    borderRadius: "15px 15px 0 0",
    fontSize: 0,
    lineHeight: 0,
    padding: 0,
  },
  bottom: {
    width: "30px",
    height: "15px",
    background: theme.color.accentDeep,
    borderRadius: "0 0 15px 15px",
    fontSize: 0,
    lineHeight: 0,
    padding: 0,
  },
  offset: { width: "13px", fontSize: 0, lineHeight: 0, padding: 0 },
  word: {
    padding: "0 0 0 10px",
    fontSize: "24px",
    lineHeight: "30px",
    fontWeight: 700,
    letterSpacing: ".05em",
    textTransform: "uppercase",
    color: theme.color.textStrong,
    whiteSpace: "nowrap",
    verticalAlign: "middle",
  },
} satisfies Record<string, React.CSSProperties>;

export function Logo() {
  return (
    <table border={0} cellPadding="0" cellSpacing="0" role="presentation" style={styles.table} width="auto">
      <tbody>
        <tr>
          <td>
            <table border={0} cellPadding="0" cellSpacing="0" role="presentation" style={styles.mark}>
              <tbody>
                <tr>
                  <td colSpan={2} style={styles.top} />
                  <td style={styles.offset} />
                </tr>
                <tr>
                  <td style={styles.offset} />
                  <td colSpan={2} style={styles.bottom} />
                </tr>
              </tbody>
            </table>
          </td>
          <td style={styles.word}>Articles</td>
        </tr>
      </tbody>
    </table>
  );
}
