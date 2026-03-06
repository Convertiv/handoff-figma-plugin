/** @type {import('handoff-app').Component} */
module.exports = {
  id: "about",
  version: "1.0.0",
  entries: {
    template: "./template.hbs",
    scss: "./style.scss",
    js: "./script.js",
  },
  image: "/images/components/about.png",
  title: "About Us",
  description: `A three column block layout for highlighting the company's 
  values, mission, and history. Each column can lead with either an image and
  a title, or an icon and title.  Below is a rich body, followed by a 
  CTA button, link or both. Footnotes are allowed at the bottom of the block.`,
  image: "/images/components/about.png",
  figma: "https://www.figma.com/design/3GcQn3eA8Kg9kprYXBXksv/Cynosure---Design-System-2025?node-id=6657-10450&t=41Y2no7uJubiTBuF-4",
  type: "block",
  group: "Content",
  tags: ["page", "about", "us"],
  should_do: [
    "Use this component for about us pages",
    "Use images that represent company values and culture",
    "Keep content concise and focused on key company information",
    "Include clear calls-to-action to learn more"
  ],
  should_not_do: [
    "Don't use this component for product or service pages",
    "Don't overload with too much detailed information",
    "Don't use generic stock photos that don't reflect the company",
    "Don't duplicate content from other pages"
  ],
  properties: {
    leftCard: {
      name: "Left Column Card",
      type: "object",
      description: "Left column card with image",
      properties: {
        image: {
          type: "image",
          name: "Image",
          description: "The image of the card",
          rules: {
            required: true,
            dimensions: {
              min: { width: 410, height: 235 },
              max: { width: 1210, height: 685 },
            }, 
          },
          default: {
            src: "https://placehold.co/420x236",
            srcset: "https://placehold.co/420x236 800w, https://placehold.co/300x173 300w, https://placehold.co/768x442 768w, https://placehold.co/492x283 492w, https://placehold.co/685x394 685w",
            sizes: "(max-width: cynosure-medium) 100vw, cynosure-medium",
            alt: "Placeholder image",
          },
          properties: {
            src: { type: "string", description: "Image source URL" },
            srcset: { type: "string", description: "Image srcset for responsive images" },
            sizes: { type: "string", description: "Image sizes attribute" },
            alt: { type: "string", description: "Image alt text" },
          },
        },
        title: {
          name: "Title",
          description: "The title of the card",
          rules: {
            required: true,
          },
          type: "text",
          default: "Lorem Ipsum Dolor Sit Amet",
        },
        content: {
          name: "Content",
          description: "The content of the card",
          rules: {
            required: true,
          },
          type: "richtext",
          default: "<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>",
        },
        button: {
          name: "Button",
          type: "button",
          properties: {
            text: { type: "string", description: "Button text" },
            url: { type: "string", description: "Button URL" },
          },
          default: {
            text: "Learn More",
            url: "#",
          },
        },
        link: {
          name: "Link",
          description: "The link of the card",
          rules: {
            required: true,
          },
          type: "link",
          default: {
            url: "#",
            text: "Learn More",
          },
        },
      },
    },
    rightCards: {
      name: "Right Cards",
      type: "array",
      description: "Right column cards with icons",
      items: {
        name: "Right Column Card",
        type: "object",
        properties: {
          icon: {
            name: "Icon",
            type: "image",
            properties: {
              src: { type: "string", description: "Icon source URL" },
              alt: { type: "string", description: "Icon alt text" },
            },
            default: {
              src: "https://placehold.co/64x64?text=Icon",
              alt: "Placeholder icon",
            },
          },
          title: {
            name: "Title",
            description: "The title of the card",
            rules: {
              required: true,
            },
            type: "text",
            default: "Lorem Ipsum Title",
          },
          content: {
            name: "Content",
            description: "The content of the card",
            rules: {
              required: true,
            },
            type: "richtext",
            default: "<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p><ul><li>Duis aute irure dolor in reprehenderit.</li><li>Excepteur sint occaecat cupidatat non proident.</li></ul>",
          },
          link: {
            name: "Link",
            description: "The link of the card",
            rules: {
              required: true,
            },
            type: "link",
            default: {
              url: "#",
              text: "Learn More",
            },
          },
        },
      },
    },
  },
  previews: {
    generic: {
      title: "Generic",
      values: {
        leftCard: {
          image: {
            src: "https://placehold.co/420x236?text=About+Image",
            srcset: "https://placehold.co/420x236?text=About+Image 800w, https://placehold.co/300x173?text=About 300w, https://placehold.co/768x442?text=About 768w, https://placehold.co/492x283?text=About 492w, https://placehold.co/685x394?text=About 685w",
            sizes: "(max-width: cynosure-medium) 100vw, cynosure-medium",
            alt: "Lorem ipsum placeholder image",
          },
          title: "Lorem Ipsum Dolor Sit Amet",
          content: "<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>",
          button: {
            text: "Learn More",
            url: "#",
          },
          link: {
            text: "Learn More",
            url: "#",
          },
        },
        rightCards: [
          {
            icon: {
              src: "https://placehold.co/64x64?text=1",
              alt: "Lorem ipsum icon",
            },
            title: "Lorem Ipsum Title One",
            content: "<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p><ul><li>Duis aute irure dolor in reprehenderit.</li><li>Excepteur sint occaecat cupidatat non proident.</li><li>Sed ut perspiciatis unde omnis iste natus.</li></ul>",
            link: {
              text: "Learn More",
              url: "#",
            },
          },
          {
            icon: {
              src: "https://placehold.co/64x64?text=2",
              alt: "Lorem ipsum icon",
            },
            title: "Lorem Ipsum Title Two",
            content: "<p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p><ul><li>Temporibus autem quibusdam et aut officiis.</li><li>Itaque earum rerum hic tenetur a sapiente delectus.</li><li>Neque porro quisquam est qui dolorem ipsum quia dolor.</li></ul>",
            link: {
              text: "Learn More",
              url: "#",
            },
          },
        ],
      },
    },
    live: {
      title: "Live",
      values: {
        leftCard: {
          image: {
            src: "https://cynosure20stg.wpengine.com/wp-content/uploads/2018/10/amps-preview-800px.png",
            srcset: "https://cynosure20stg.wpengine.com/wp-content/uploads/2018/10/amps-preview-800px.png 800w, https://cynosure20stg.wpengine.com/wp-content/uploads/2018/10/amps-preview-800px-300x173.png 300w, https://cynosure20stg.wpengine.com/wp-content/uploads/2018/10/amps-preview-800px-768x442.png 768w, https://cynosure20stg.wpengine.com/wp-content/uploads/2018/10/amps-preview-800px-492x283.png 492w, https://cynosure20stg.wpengine.com/wp-content/uploads/2018/10/amps-preview-800px-685x394.png 685w",
            sizes: "(max-width: cynosure-medium) 100vw, cynosure-medium",
            alt: "amps-preview-800px",
          },
          title: "Focused on your success",
          content: "Enjoy a dedicated support channel, increased patient visibility, and turnkey marketing materials with our AMPS Advantage™ customer success portal for partners.",
          button: {
            text: "About AMPS",
            url: "https://cynosure20stg.wpengine.com/for-providers/partnership-information/amps-program/",
          },
          link: {
            text: "Provider Log-in",
            url: "https://customer.cynosure.com/",
          },
        },
        rightCards: [
          {
            icon: {
              src: "https://cynosure20stg.wpengine.com/wp-content/uploads/2018/08/icon-partnership.png",
              alt: "icon-partnership",
            },
            title: "Partnership benefits",
            content: "Your practice. Our products. As an innovator and leader in the aesthetic laser industry, our partners are always at the forefront of cutting-edge technology and privy to amazing professional support. Partner with Cynosure and see for yourself.",
            listItems: [
              "Get access to the industry's most comprehensive product family and provide more services to increase your revenue opportunities.",
              "Expand your client base for aesthetic laser applications as well as traditional services.",
              "Leverage cost-effective technology to keep pace with evolving client needs while potentially cutting down on time to administer treatments.",
            ],
            link: {
              text: "More Info",
              url: "https://cynosure20stg.wpengine.com/for-providers/partnership-information/benefits/",
            },
          },
          {
            icon: {
              src: "https://cynosure20stg.wpengine.com/wp-content/uploads/2018/08/icon-service.png",
              alt: "icon-service",
            },
            title: "Service",
            content: "When you purchase Cynosure technology, you're not only investing in your current and future growth, you're getting a fully supportive partnership with our exclusive Amplified Marketing Practice Support program, and access to The AMPS Advantage™ for:",
            listItems: [
              "Increased patient visibility",
              "Enhanced turnkey marketing tools",
              "Dedicated support channel",
            ],
            link: {
              text: "More Info",
              url: "https://cynosure20stg.wpengine.com/for-providers/partnership-information/service/",
            },
          },
        ],
      },
    },

  },
};
