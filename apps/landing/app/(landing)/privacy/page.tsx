import { Separator } from '@workspace/ui/components/separator';

import { Heading2, Heading3, Paragraph } from '@/components/layout/app-heading';
import { SectionContent, SectionInner, SectionWrapper } from '@/components/layout/app-section';

interface Section {
  title: string;
  points: { name: string; text: string }[];
}

// One Line per Point
const sections: Section[] = [
  {
    title: 'What We Collect',
    points: [
      { name: 'Contact', text: 'Your name, email and phone number.' },
      { name: 'Activity', text: 'The calls, messages and files you share with us.' },
      { name: 'Technical', text: 'Your browser, IP address and approximate location.' },
      { name: 'Cookies', text: 'The ones our website and app need to work.' }
    ]
  },
  {
    title: 'How We Use It',
    points: [
      { name: 'Service', text: 'To work with you and answer your questions.' },
      { name: 'Outreach', text: 'To reach companies that may need our help.' },
      { name: 'Security', text: 'To prevent abuse and fix what fails.' }
    ]
  },
  {
    title: 'Who Receives It',
    points: [
      { name: 'Team', text: 'The people of Motakaro who work with you.' },
      { name: 'Providers', text: 'The hosting, meeting and AI services we work with.' }
    ]
  },
  {
    title: 'How Long We Keep It',
    points: [
      { name: 'Chats', text: 'The ones of our website, for about 90 days.' },
      { name: 'The Rest', text: 'While we work together, or until you ask us.' }
    ]
  },
  {
    title: 'Your Rights',
    points: [
      { name: 'Access', text: 'You can ask for a copy of your data.' },
      { name: 'Changes', text: 'You can ask us to correct or delete your data.' },
      { name: 'Contact', text: 'You can write to our support email at any time.' }
    ]
  }
];

export default function Page() {
  return (
    <SectionWrapper className="flex flex-1">
      <SectionInner>
        <SectionContent className="flex flex-col gap-5">
          <Heading2 as="h1">Privacy Policy</Heading2>
          <Heading3 as="p">What we do with your data, in plain words. We never sell it.</Heading3>
        </SectionContent>
        <SectionContent className="flex flex-1 flex-col gap-6 lg:gap-8">
          {sections.map((section, index) => (
            <div
              key={section.title}
              className="flex flex-col gap-6 lg:gap-8"
            >
              <Separator />
              <div className="flex flex-col gap-3">
                <Heading3 as="h2">
                  [ {index + 1} ] {section.title}
                </Heading3>
                <ul className="flex flex-col gap-3 lg:gap-2">
                  {section.points.map((point) => (
                    <li
                      key={point.name}
                      className="flex flex-col lg:flex-row"
                    >
                      <Paragraph className="text-muted-foreground lg:w-40">{point.name}</Paragraph>
                      <Paragraph>{point.text}</Paragraph>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </SectionContent>
      </SectionInner>
    </SectionWrapper>
  );
}
