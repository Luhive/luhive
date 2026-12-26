import {
	Body,
	Container,
	Head,
	Html,
	Link,
	Preview,
	Text,
} from "@react-email/components";
import * as React from "react";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";

type WelcomeTexts = {
	preview: string;
	title: string;
	about: string;
	storiesTitle: string;
	stories: { title: string; text: string }[];
	blog: string;
	reply: string;
	signature: string;
	reason: string;
	unsubscribe: string;
};

// Only what the public recaps on the blog already say: no member, event or community counts of Luhive.
const TEXTS: Record<BlogLanguage, WelcomeTexts> = {
	en: {
		preview: "You'll hear from us when a new event recap is out",
		title: "You're registered",
		about:
			"This is the Luhive newsletter about community events in Azerbaijan: who spoke, what people built and what is worth remembering. We write when a new recap is out",
		storiesTitle: "What has been happening",
		stories: [
			{
				title: "Students are building",
				text: "20 teams at Odlar Yurdu University made cybersecurity tools with AI in two days",
			},
			{
				title: "Founders talk about failure too",
				text: "A talk in Baku was about why an AI startup closed and what came next",
			},
			{
				title: "It's not only Baku",
				text: "In Sumgait founders met around a table of xəngəl, with no stage and no pitches",
			},
		],
		blog: "Read the recaps",
		reply: "Been to an event we should write about? Just reply to this email, I read every answer",
		signature: "Ali from Luhive",
		reason:
			"You get this because somebody signed up with this address on the Luhive blog. Not you, or changed your mind?",
		unsubscribe: "Unsubscribe",
	},
	az: {
		preview: "Yeni tədbirdən qeydlər çıxanda sənə yazacağıq",
		title: "Qeydiyyatdan keçdin",
		about:
			"Bu, Azərbaycandakı icma tədbirləri haqqında Luhive newsletter'idir: kim danışdı, nə quruldu və nə yadda qaldı. Yeni qeydlər çıxanda sənə yazacağıq",
		storiesTitle: "Son vaxtlar nələr olub",
		stories: [
			{
				title: "Tələbələr qurur",
				text: "Odlar Yurdu Universitetində 20 komanda iki günə AI ilə kibertəhlükəsizlik həlləri hazırladı",
			},
			{
				title: "Founder'lər uğursuzluqdan da danışır",
				text: "Bakıda bir söhbət AI startapın niyə bağlandığı və sonra nə olduğu haqqında idi",
			},
			{
				title: "Hər şey Bakıda olmur",
				text: "Sumqayıtda founder'lər xəngəl süfrəsinə yığışdı, nə səhnə var idi, nə pitch",
			},
		],
		blog: "Qeydləri oxu",
		reply: "Yazmalı olduğumuz tədbirdə olmusan? Bu məktuba cavab yaz, hamısını oxuyuram",
		signature: "Əli, Luhive",
		reason:
			"Luhive bloqunda bu ünvanla abunə olunduğu üçün bu məktubu alırsan. Sən deyilsən və ya fikrini dəyişmisən?",
		unsubscribe: "Abunəlikdən çıx",
	},
};

const INK = "#1a1a1a";
const MUTED = "#6b6b6b";
const ORANGE = "#ff7e47";

// The reader's own system font: the web font of the other emails has no letter ə.
const bodyStyle: React.CSSProperties = {
	backgroundColor: "#ffffff",
	fontFamily:
		"-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
	margin: 0,
};

const containerStyle: React.CSSProperties = { maxWidth: "520px", padding: "32px 20px" };

const brandStyle: React.CSSProperties = {
	color: ORANGE,
	fontSize: "15px",
	fontWeight: 700,
	lineHeight: "20px",
	margin: "0 0 24px",
};

const titleStyle: React.CSSProperties = {
	color: INK,
	fontSize: "28px",
	fontWeight: 700,
	letterSpacing: "-0.02em",
	lineHeight: "34px",
	margin: "0 0 12px",
};

const textStyle: React.CSSProperties = {
	color: INK,
	fontSize: "16px",
	lineHeight: "25px",
	margin: "0 0 16px",
};

const storyStyle: React.CSSProperties = {
	borderTop: "1px solid #ececec",
	color: MUTED,
	fontSize: "15px",
	lineHeight: "22px",
	margin: 0,
	padding: "14px 0",
};

const storyTitleStyle: React.CSSProperties = { color: INK, fontWeight: 600 };

const blogLinkStyle: React.CSSProperties = {
	color: INK,
	fontWeight: 600,
	textDecoration: "underline",
	textDecorationColor: ORANGE,
	textUnderlineOffset: "4px",
};

const finePrintStyle: React.CSSProperties = {
	color: MUTED,
	fontSize: "12px",
	lineHeight: "18px",
	margin: "32px 0 0",
};

const finePrintLinkStyle: React.CSSProperties = { color: "inherit", textDecoration: "underline" };

interface NewsletterWelcomeEmailProps {
	language: BlogLanguage;
	blogUrl: string;
	unsubscribeUrl: string;
}

/** No pictures and one link besides unsubscribing: it should read as a letter, not as an advert. */
export const NewsletterWelcomeEmail = ({
	language,
	blogUrl,
	unsubscribeUrl,
}: NewsletterWelcomeEmailProps) => {
	const texts = TEXTS[language];
	return (
		<Html lang={language}>
			<Head />
			<Preview>{texts.preview}</Preview>
			<Body style={bodyStyle}>
				<Container style={containerStyle}>
					<Text style={brandStyle}>Luhive</Text>
					{/* Not a heading tag: the plain-text version would write it in capitals, with a wrong Azerbaijani İ. */}
					<Text style={titleStyle}>{texts.title}</Text>
					<Text style={textStyle}>{texts.about}</Text>

					<Text style={{ ...textStyle, fontWeight: 600, margin: "28px 0 10px" }}>
						{texts.storiesTitle}
					</Text>
					{texts.stories.map(({ title, text }) => (
						<Text key={title} style={storyStyle}>
							<span style={storyTitleStyle}>{title}</span>
							<br />
							{text}
						</Text>
					))}
					<Text style={{ ...textStyle, margin: "8px 0 28px" }}>
						<Link href={blogUrl} style={blogLinkStyle}>
							{texts.blog}
						</Link>
					</Text>

					<Text style={textStyle}>{texts.reply}</Text>
					<Text style={{ ...textStyle, margin: 0 }}>{texts.signature}</Text>

					<Text style={finePrintStyle}>
						{texts.reason}{" "}
						<Link href={unsubscribeUrl} style={finePrintLinkStyle}>
							{texts.unsubscribe}
						</Link>
					</Text>
				</Container>
			</Body>
		</Html>
	);
};

export default NewsletterWelcomeEmail;
