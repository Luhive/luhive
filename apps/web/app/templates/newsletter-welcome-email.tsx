import { Body, Container, Head, Html, Link, Preview, Text } from "@react-email/components";
import * as React from "react";
import type { BlogLanguage } from "~/modules/blog/model/blog.types";

const TEXTS = {
	en: {
		joined: "You're in. We'll write to you when a new event recap is out",
		blog: "See the recaps on the blog",
		reason: "You get this because somebody signed up with this address on the Luhive blog. Not you, or changed your mind?",
		unsubscribe: "Unsubscribe",
	},
	az: {
		joined: "Abunə oldun. Yeni tədbirdən qeydlər çıxanda sənə yazacağıq",
		blog: "Bloqdakı qeydlərə bax",
		reason: "Luhive bloqunda bu ünvanla abunə olunduğu üçün bu məktubu alırsan. Sən deyilsən və ya fikrini dəyişmisən?",
		unsubscribe: "Abunəlikdən çıx",
	},
} satisfies Record<BlogLanguage, Record<string, string>>;

// The reader's own system font: the web font of the other emails has no letter ə.
const bodyStyle: React.CSSProperties = {
	backgroundColor: "#ffffff",
	fontFamily:
		"-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
};

const containerStyle: React.CSSProperties = {
	maxWidth: "520px",
	padding: "24px 20px",
};

const textStyle: React.CSSProperties = {
	color: "#1a1a1a",
	fontSize: "15px",
	lineHeight: "24px",
	margin: "0 0 16px",
};

const finePrintStyle: React.CSSProperties = {
	color: "#737373",
	fontSize: "12px",
	lineHeight: "18px",
	margin: "32px 0 0",
};

const linkStyle: React.CSSProperties = { color: "inherit", textDecoration: "underline" };

interface NewsletterWelcomeEmailProps {
	language: BlogLanguage;
	blogUrl: string;
	unsubscribeUrl: string;
}

export const NewsletterWelcomeEmail = ({
	language,
	blogUrl,
	unsubscribeUrl,
}: NewsletterWelcomeEmailProps) => {
	const texts = TEXTS[language];
	return (
		<Html lang={language}>
			<Head />
			<Preview>{texts.joined}</Preview>
			<Body style={bodyStyle}>
				<Container style={containerStyle}>
					<Text style={textStyle}>{texts.joined}</Text>
					<Text style={textStyle}>
						<Link href={blogUrl} style={linkStyle}>
							{texts.blog}
						</Link>
					</Text>
					<Text style={finePrintStyle}>
						{texts.reason}{" "}
						<Link href={unsubscribeUrl} style={linkStyle}>
							{texts.unsubscribe}
						</Link>
					</Text>
				</Container>
			</Body>
		</Html>
	);
};

export default NewsletterWelcomeEmail;
