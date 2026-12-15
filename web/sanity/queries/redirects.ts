export type RedirectListItem = {
  _type: 'redirect' | 'externalRedirect';
  from: string;
  to: string | null;
  lang: string | null;
};

export const redirectList = /* groq */ `
  *[_type in ["redirect", "externalRedirect"] && defined(from)] | order(_id asc) {
    _type,
    from,
    lang,
    "to": select(
      _type == "externalRedirect" => to,
      // The homepage route is a singleton without a slug
      to->_type == "route_homepage" => "/",
      to->slug.current
    )
  }
`;
