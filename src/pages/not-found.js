const heading = "Page not found";

export const notFound = {
  route: "/404/",
  file: "404.html",
  title: heading,
  heading,
  description: "This page does not exist.",
  body: `<section>
  <h1 class="section-heading">${heading}</h1>
  <p>Either I moved something without a redirect, or the URL has a typo.</p>
  <p><a href="/">Return to the home page</a>.</p>
</section>`,
};
