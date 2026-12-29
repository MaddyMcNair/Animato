import os

keys = [k for k in os.environ if any(x in k.lower() for x in ["key", "token", "eleven", "voice", "azure", "openai"])]
print("Environment keys found:", keys)
