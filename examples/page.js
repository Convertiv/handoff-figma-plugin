/** @type {import('handoff-app').Page} */
module.exports = {
    title: "Product Page",
    description: "Product page with hero, content, before/after, testimonials, and CTA. Mirrors cynosure.com/product/clarity-ii/.",
    group: "Templates",
    image: "/images/components/hero-product.png",
    components: ["header", "hero-basic", "text-split-image", "text-split-image", "accordion-simple", "footer"],
    previews: {
      default: {
        title: "Default",
        values: [
          {
            logo: {
              src: "https://cynosure.handoff.com/images/layout/logo-cynosure-primary.svg",
              alt: "Cynosure Lutronic - Advanced Aesthetic Solutions",
            },
            logoUrl: "https://www.cynosure.com",
            utilityNav: {
              webstore: {
                label: "Provider Webstore",
                url: "https://clshop.cynosurelutronic.com/",
              },
              login: {
                label: "Provider Log-In",
                url: "https://customer.cynosure.com/",
              },
            },
          },
          {
            theme: "light",
            variation: "centered",
            backgroundImage: {
              src: "https://cynosure20stg.wpengine.com/wp-content/uploads/2024/04/Website-provider-provider-page-1.png",
              alt: "Hero background",
            },
            overlayOpacity: 0,
            breadcrumb: [
              { link: { label: "Page", url: "#" } },
              { link: { label: "Page", url: "#" } },
            ],
            logo: {
              src: "/images/logo.svg",
              alt: "Cynosure Logo",
            },
            title: "Help Patients Discover Their Beautiful—Together.",
            body: "<p>Stay ahead of patient needs and at the forefront of what's next by partnering with Cynosure Lutronic.</p>",
            buttons: [
              { label: "Button text", href: "#", variant: "primary" },
              { label: "Button text", href: "#", variant: "outline-dark" },
            ],
          },
          {
            content_order: "text-first",
            split_ratio: "60-40",
            title: "ABC Content Normal",
            body: "<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec in erat in ligula facilisis pretium sodales eget nisi. Phasellus tempus ornare hendrerit. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.</p>",
            image: { src: "/images/page/modal1.png", alt: "Placeholder image" },
            ctas: [
              { link: { label: "Button label", url: "#" }, style: "primary" },
              { link: { label: "Button label", url: "#" }, style: "transparent-black" },
            ],
          },{
            content_order: "image-first",
            split_ratio: "40-60",
            title: "ABC Content Normal",
            body: "<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec in erat in ligula facilisis pretium sodales eget nisi. Phasellus tempus ornare hendrerit. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.</p>",
            image: { src: "https://placehold.co/800x800", alt: "Placeholder" },
            backgroundImage: { src: "/images/page/modal2.png", alt: "Section background" },
            backgroundPosition: "right center",
            ctas: [
              { link: { label: "BUTTON TEXT", url: "#" }, style: "primary" },
            ],
          },
          {
            title: "Lorem ipsum",
            items: [
              {
                title: "Lorem ipsum dolor sit amet, consectetur adipiscing elit?", content: `<p>
                            Proin sodales, nibh eget sollicitudin consectetur, elit
                            nisl malesuada urna, ac fermentum turpis urna id augue.
                            Vestibulum eu consectetur nunc. In ultricies erat nisl,
                            a fringilla risus viverra sed. Phasellus vel sodales
                            elit. Morbi nec adipiscing dolor. Vivamus volutpat vitae
                            velit vel sagittis.
                          </p>`, open: true
              },
              {
                title: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", content: `<p>
                            Proin sodales, nibh eget sollicitudin consectetur, elit
                            nisl malesuada urna, ac fermentum turpis urna id augue.
                            Vestibulum eu consectetur nunc. In ultricies erat nisl,
                            a fringilla risus viverra sed. Phasellus vel sodales
                            elit. Morbi nec adipiscing dolor. Vivamus volutpat vitae
                            velit vel sagittis.
                          </p>` },
              {
                title: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", content: `<p>
                                      Proin sodales, nibh eget sollicitudin consectetur, elit
                                      nisl malesuada urna, ac fermentum turpis urna id augue.
                                      Vestibulum eu consectetur nunc. In ultricies erat nisl,
                                      a fringilla risus viverra sed. Phasellus vel sodales
                                      elit. Morbi nec adipiscing dolor. Vivamus volutpat vitae
                                      velit vel sagittis.
                                    </p>` },
    
    
            ]
          },{
            logo: {
              src: "https://cynosure.handoff.com/images/layout/logo-cynosure-black.svg",
              alt: "Cynosure",
              url: "#",
            },
            legalText: [
              "Cras posuere purus eu elementum congue vivamus rhoncus eget nibh tinciduntsemper gravida commodo porta nisi.",
              "Hologic, Inc. owns exclusive rights to photography. Use of photography without written permission of Cynosure is prohibited.",
            ],
            navColumns: [
              {
                links: [
                  { text: "For Providers", url: "#" },
                  { text: "Products", url: "#" },
                  { text: "Events and Webinars", url: "#" },
                  { text: "Partnership Information", url: "#" },
                ],
              },
              {
                links: [
                  { text: "For Patients", url: "#" },
                  { text: "Treatments", url: "#" },
                  { text: "Find a Provider", url: "#" },
                ],
              },
              {
                links: [
                  { text: "About Us", url: "#" },
                  { text: "Leadership", url: "#" },
                  { text: "News", url: "#" },
                  { text: "Careers", url: "#" },
                  { text: "Investors", url: "#" },
                ],
              },
              {
                links: [
                  { text: "Contact Us", url: "#" },
                  { text: "Terms & Conditions", url: "#" },
                  { text: "Site Map", url: "#" },
                  { text: "Privacy Policy", url: "#" },
                  { text: "California Supply Chain Act", url: "#" },
                ],
              },
            ],
            socialLinks: [
              { name: "Facebook", url: "#", icon: "https://cynosure.handoff.com/svg/facebook.svg" },
              { name: "Twitter", url: "#", icon: "https://cynosure.handoff.com/svg/twitter.svg" },
              { name: "Youtube", url: "#", icon: "https://cynosure.handoff.com/svg/youtube.svg" },
              { name: "Pinterest", url: "#", icon: "https://cynosure.handoff.com/svg/pinterest.svg" },
              { name: "Linkedin", url: "#", icon: "https://cynosure.handoff.com/svg/linkedin.svg" },
            ],
            languageSwitcher: {
              options: ["International", "English", "English (UK)", "Deutsch", "Morocco", "Australia"],
            },
          },
        ]
      }
    }
  };