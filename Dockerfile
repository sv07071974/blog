FROM python:3.11-slim

WORKDIR /app

# Install Python deps
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app source
COPY . .

# Environment
ENV PYTHONUNBUFFERED=1

# App port
EXPOSE 5501

# Run Flask app
CMD ["python", "server.py"]