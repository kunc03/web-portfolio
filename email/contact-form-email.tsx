import React from 'react';
import {
  Html,
  Body,
  Head,
  Heading,
  Hr,
  Container,
  Preview,
  Section,
  Text,
} from '@react-email/components';

type ContactFormEmailProps = {
  message: string;
  senderEmail: string;
};

export default function ContactFormEmail({ message, senderEmail }: ContactFormEmailProps) {
  const receivedWib = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());

  return (
    <Html>
      <Head />
      <Preview>{`New portfolio inquiry from ${senderEmail}`}</Preview>
      <Body
        style={{
          backgroundColor: '#f1f5f9',
          color: '#0f172a',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          margin: 0,
          padding: '24px 0',
        }}
      >
        <Container style={{ margin: '0 auto', maxWidth: '600px', padding: '0 16px' }}>
          {/* Accent Header Bar matching Sky & Slate portfolio identity */}
          <Section
            style={{
              height: '6px',
              backgroundColor: '#0284c7',
              background: 'linear-gradient(135deg, #0f172a 0%, #0284c7 55%, #38bdf8 100%)',
              borderRadius: '16px 16px 0 0',
            }}
          />

          {/* Main Card */}
          <Section
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderTop: 'none',
              padding: '32px',
              borderRadius: '0 0 16px 16px',
            }}
          >
            <Text
              style={{
                display: 'inline-block',
                margin: '0 0 12px 0',
                padding: '4px 10px',
                borderRadius: '9999px',
                backgroundColor: '#e0f2fe',
                color: '#0369a1',
                fontSize: '11px',
                fontWeight: 'bold',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              MyPKunc Portfolio Inbox
            </Text>

            <Heading
              style={{
                fontSize: '22px',
                fontWeight: 'bold',
                color: '#0f172a',
                margin: '0 0 8px 0',
                lineHeight: '1.3',
                letterSpacing: '-0.02em',
              }}
            >
              New Contact Form Message
            </Heading>

            <Text style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0' }}>
              Received on {receivedWib} WIB via mypkunc.vercel.app
            </Text>

            {/* Sender Card */}
            <Section
              style={{
                backgroundColor: '#f8fafc',
                padding: '14px 18px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                marginBottom: '16px',
              }}
            >
              <Text
                style={{
                  textTransform: 'uppercase',
                  fontSize: '11px',
                  letterSpacing: '0.06em',
                  fontWeight: 'bold',
                  color: '#64748b',
                  margin: '0 0 4px 0',
                }}
              >
                From
              </Text>
              <Text style={{ fontSize: '15px', fontWeight: '600', margin: 0 }}>
                <a href={`mailto:${senderEmail}`} style={{ color: '#0284c7', textDecoration: 'none' }}>
                  {senderEmail}
                </a>
              </Text>
            </Section>

            {/* Message Card */}
            <Section
              style={{
                backgroundColor: '#f8fafc',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                marginBottom: '24px',
              }}
            >
              <Text
                style={{
                  textTransform: 'uppercase',
                  fontSize: '11px',
                  letterSpacing: '0.06em',
                  fontWeight: 'bold',
                  color: '#64748b',
                  margin: '0 0 8px 0',
                }}
              >
                Message
              </Text>
              <Text
                style={{
                  fontSize: '15px',
                  color: '#1e293b',
                  whiteSpace: 'pre-line',
                  lineHeight: '1.65',
                  margin: 0,
                }}
              >
                {message}
              </Text>
            </Section>

            {/* Primary Reply CTA */}
            <Section style={{ textAlign: 'left', marginBottom: '24px' }}>
              <a
                href={`mailto:${senderEmail}?subject=Re:%20Portfolio%20Inquiry`}
                style={{
                  display: 'inline-block',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: '600',
                  padding: '11px 22px',
                  borderRadius: '9999px',
                  textDecoration: 'none',
                }}
              >
                Reply to {senderEmail}
              </a>
            </Section>

            <Hr style={{ margin: '20px 0', borderColor: '#e2e8f0' }} />

            <Text style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', margin: 0 }}>
              Automated notification from your portfolio contact form. Replying directly goes to the sender.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
