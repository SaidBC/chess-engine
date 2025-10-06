FROM ubuntu:22.04

# Install dependencies
RUN apt-get update && apt-get install -y wget tar socat

# Download and unzip Stockfish
RUN wget https://github.com/official-stockfish/Stockfish/releases/latest/download/stockfish-ubuntu-x86-64.tar && \
    tar -xvf stockfish-ubuntu-x86-64.tar && \
    echo "--- Listing extracted files ---" && \
    ls -lR stockfish && \
    echo "--- Moving file ---" && \
    mv stockfish/stockfish-ubuntu-x86-64 /usr/local/bin/stockfish && \
    chmod +x /usr/local/bin/stockfish && \
    rm -rf stockfish-ubuntu-x86-64.tar stockfish

# Expose the port
EXPOSE 5000

# Run socat to forward TCP to Stockfish process
CMD ["socat", "TCP-LISTEN:5000,fork,reuseaddr", "EXEC:/usr/local/bin/stockfish"]
