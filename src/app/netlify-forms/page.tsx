import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false
  },
  title: "Netlify Forms"
};

export default function NetlifyFormsPage() {
  return (
    <main
      hidden
      dangerouslySetInnerHTML={{
        __html: `<form name="subscribe" method="POST" data-netlify="true" netlify hidden>
  <input type="hidden" name="form-name" value="subscribe" />
  <input type="email" name="email" />
</form>`
      }}
    />
  );
}
