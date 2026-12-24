interface Project {
  id: string;
  title: string;
  image: string;
  alt: string;
  href: string;
  action: string;
  secondary?: { href: string; label: string };
}

export const projects: Project[] = [
  {
    id: "curiosity",
    title: "The Curiosity Machine",
    image: "/playground/curiosity.webp",
    alt: "A question mark, a magnifying glass and a ringed planet",
    href: "/curiosity",
    action: "Surprise me",
  },
  {
    id: "butterfly",
    title: "The Butterfly Effect",
    image: "/playground/butterfly.webp",
    alt: "A colourful butterfly with three diverging paths",
    href: "/butterfly-effect",
    action: "Play the story",
    secondary: { href: "/butterfly-effect#about", label: "About the story" },
  },
  {
    id: "scale",
    title: "Everything, to Scale",
    image: "/playground/scale.webp",
    alt: "An illustrated journey from tiny particles to galaxies",
    href: "/everything-to-scale",
    action: "Explore the scale",
    secondary: { href: "/everything-to-scale#compare", label: "Compare anything" },
  },
  {
    id: "crack",
    title: "Crack the Code",
    image: "/playground/crack.webp",
    alt: "A teal combination safe and brass key",
    href: "/crack-the-code",
    action: "Crack the code",
  },
  {
    id: "just-press-it",
    title: "Just Press It",
    image: "/playground/just-press-it.webp",
    alt: "A red arcade button with a tiny cursor",
    href: "/just-press-it",
    action: "Try to press it",
  },
  {
    id: "bubbles",
    title: "Pop Some Bubbles",
    image: "/playground/bubbles.webp",
    alt: "Rainbow coloured soap bubbles, one bursting into droplets",
    href: "/built/bubbles",
    action: "Pop some bubbles",
    secondary: { href: "/built/bubbles", label: "How it works" },
  },
];
