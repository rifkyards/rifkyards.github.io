---
cover:
    image: '/media/images/aws/aws-summit-jakarta-2026/header.jpeg'
    alt: "AWS Summit Jakarta 2026"
date: '2026-12-24T00:00:00Z'
title: 'AWS Summit Jakarta 2026: The SOAR Session That Hooked Me'
tags: ["AWS", "Security", "SOAR", "GuardDuty", "Incident Response", "AI Agents", "Event"]
category: ["AWS"]
ShowToc: true
---

# Introduction

This post is a little bit late, since the event was already about 4 months ago 😅 But here it is, I want to talk about my first experience attending AWS Summit...

This time I came with my friends. I was expecting to get new information about how to implement AWS tech, especially in security and AI. So excited that I got what I expected!

There was a lot to see, but one short session stayed with me the most: a 15-minute talk about building a SOAR system on AWS. We'll talk about this one later. First, let me take you around the event.

By the way, this year's AWS Summit Jakarta took place on August 6 at The Ritz-Carlton Jakarta, Pacific Place. It was a full day of talks, demos, and booths about cloud, AI, and security.

# Around the Summit

## The Venue
![Event map](/media/images/aws/aws-summit-jakarta-2026/event-map.jpeg)

The event filled Level 4, with a keynote, four session tracks, workshops, and an expo area. The expo was split into four zones: Industries, Migration and Modernization, Data and Analytics, and Artificial Intelligence.

Security appeared in several of the demos listed on the map:

* **AWS Security Agent:** automated application security.
* **Threat Hunter 360:** an interactive challenge.
* **eKYC with Face Liveness:** fraud prevention using Amazon Rekognition.
* **AWS DevOps Agent:** automated incident resolution.

The crowd was so packed, it was even over capacity. Maybe this can be something to consider for the organizer next year, how they handle the situation.

Luckily I got there early, so I didn't get held up at the gate. At the peak, around 12:00 to 2:00 PM, I could even see some people who couldn't get in.

Here's what people were saying about it:
[Threads: AWS Summit over capacity](https://www.threads.com/@ecommurz/post/Dbr3TcaEgia/anyone-at-the-aws-summit-seeing-reports-that-its-over-capacity-n-some-people/)


## The Main Stage
![Migration and modernization session](/media/images/aws/aws-summit-jakarta-2026/main-stage.jpeg)

One of the sessions on the big stage was about moving from legacy systems to a competitive advantage with AWS. It included a customer story from hibank, about migrating mission-critical banking systems to the cloud.

Happy to see the journey they are taking and how good the experience was.


## House of Kiro
![House of Kiro](/media/images/aws/aws-summit-jakarta-2026/house-of-kiro.jpeg)

The most eye-catching spot was the House of Kiro, a haunted house with spider webs, a ghost, and an escape room inside. The clues were technical.

So basically I went in with 4 people: me, my friend, and 2 strangers that we later took a photo with 😂

The first time I went in, I was confused because there was no clue how to play it.. The staff just said we need to go and read the hints.

There were 4 hints, all of them technical. Actually the feeling was just 'ok', since we just went through the hints and somehow we got the final answer. We didn't get any gift though, it had already run out..

Overall the vibes were good, we all enjoyed the game!

## Expo, Startups, and Music
![Expo booths](/media/images/aws/aws-summit-jakarta-2026/expo-booths.jpeg)

Some of the partner booths offered demos, games, and prizes. The Startup Zone showed local and regional companies working on digital identity, payments, insurance, and conversational AI. Fraud and deepfake prevention were among the featured topics.

![Startup Zone](/media/images/aws/aws-summit-jakarta-2026/startup-zone.jpeg)

A DJ booth kept the energy up between sessions.

![DJ booth](/media/images/aws/aws-summit-jakarta-2026/dj-booth.jpeg)


My fav booth was the HashiCorp booth. We got a demo of their products, and I got a pair of socks as swag that I use often 😂 Basically anything useful is good, right...


# The Session That Hooked Me
Out of everything at the event, the **Developer Chats** theater is where I got hooked. The talks were only 15 minutes long, and the audience listened through wireless headphones, so it was easy to follow in the middle of a busy hall.

![Developer Chats agenda](/media/images/aws/aws-summit-jakarta-2026/dev-chats-agenda.jpeg)

The one that stood out was DEV207, "Membangun Sistem SOAR Cloud-Native di AWS dengan Biaya Efisien", by Muhammad Daffa Rabbani, an AWS Community Builder.

SOAR stands for **Security Orchestration, Automation, and Response**. In simple terms, it connects your security tools and runs the first response steps for you.

This session was presented by Mas [Daffa](https://www.linkedin.com/in/daffarabbani/), shout out to him 👏 It was so good to get a security talk, since it's related to my latest work, where I'm focusing on bringing security architecture and solutions.

# The Problem: An Alert at 2 AM
![The scenario from the SOAR session](/media/images/aws/aws-summit-jakarta-2026/soar-scenario.jpeg)

The talk opened with a scenario:

* **The incident:** at 02:00 WIB, an unauthorized API call is detected from a compromised IAM credential.
* **The dilemma:** the security team is asleep while the attacker is taking data out.
* **The manual response:** check the logs, revoke the keys, notify the team.

None of these steps is hard. The problem is the wait. Until someone wakes up and opens a laptop, the stolen key keeps working.

# The Architecture
![SOAR system with AWS](/media/images/aws/aws-summit-jakarta-2026/soar-diagram.jpeg)

The design uses only managed AWS services, with Slack at the end:

| Stage | Service | Job |
| --- | --- | --- |
| Detect | GuardDuty | Finds suspicious activity |
| Aggregate | Security Hub | Collects findings in one place |
| Route | EventBridge | Checks severity and picks a path |
| Respond | Step Functions and Lambda | Runs the response steps |
| Notify | SNS and Amazon Q | Sends the message to Slack |
| Audit | DynamoDB | Keeps a record |

The key idea is the split at EventBridge:

* **High severity:** Step Functions and Lambda act first, then the team is notified.
* **Low severity:** no automatic action, only a notification.

This keeps automation for the cases where waiting is expensive.

Even though this was designed in a lab, it's a decent architecture that is possible to run in production...


# Other Security Lessons from the Day

## DevOps Agent: Fast Investigation
![AWS DevOps Agent demo](/media/images/aws/aws-summit-jakarta-2026/devops-agent.jpeg)


Another Dev Chats session was about the DevOps Agent. In the demo, the app lost its database connection. The agent traced the cause in under five minutes: someone had **manually removed the inbound MySQL rule from the database security group, using the root account**.

It was shown as an operations problem, but it is a security lesson too. Daily changes should not use root, and a manual security group change should raise an alert.

Props to Mas [Bella](https://www.linkedin.com/in/muhammadbellabn/) for talking about the DevOps Agent 👏 It was good to see new approaches being used and implemented.

## AI Governance: Security Across the Lifecycle
![AI governance framework](/media/images/aws/aws-summit-jakarta-2026/ai-governance.jpeg)

A main stage session also showed an AI governance framework based on ISO/IEC 22989:2022 and ISO 42001:2023. In the diagram, **security and privacy run through every stage**, from the first idea to retirement.

Retirement is easy to forget. An old AI system can still hold data, credentials, and access.

# Wrap Up
The SOAR session was one of the shortest parts of the day, but it's the one I remember the most.

I hope I can attend next year's summit too. Hope it will help me and others to learn new things, experience new things, and also get the vibes!

