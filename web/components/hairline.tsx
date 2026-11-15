const tones = { soft: "alpha-soft", subtle: "alpha-subtle" } as const;

export function HairlineRow(props: React.JSX.IntrinsicElements["li"] & { tone?: keyof typeof tones }) {
  const { tone = "soft", ...rest } = props;

  return <li data-bct={tones[tone]} data-bst="solid" data-bwt="hairline" {...rest} />;
}

export function HairlineList(props: React.JSX.IntrinsicElements["ul"]) {
  return <ul data-bct="alpha-subtle" data-bst="solid" data-bwt="hairline" data-stack="y" {...props} />;
}
