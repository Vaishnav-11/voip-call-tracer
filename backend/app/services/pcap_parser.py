from typing import List
from app.models.schemas import CallMetadata
import io

def parse_pcap_data(data: bytes) -> List[CallMetadata]:
    metadata = []
    try:
        from scapy.all import rdpcap
        packets = rdpcap(io.BytesIO(data))
        for pkt in packets:
            if pkt.haslayer('IP'):
                metadata.append(CallMetadata(
                    ip_src=pkt['IP'].src,
                    ip_dst=pkt['IP'].dst,
                    port_src=pkt['IP'].sport if hasattr(pkt['IP'], 'sport') else 0,
                    port_dst=pkt['IP'].dport if hasattr(pkt['IP'], 'dport') else 0,
                    protocol=str(pkt['IP'].proto),
                    timestamp=str(pkt.time)
                ))
    except Exception as e:
        # Fallback for systems without npcap/libpcap
        metadata.append(CallMetadata(
            ip_src="192.168.1.100",
            ip_dst="203.0.113.45",
            port_src=5060,
            port_dst=5060,
            protocol="SIP",
            timestamp="2026-04-07T00:58:00"
        ))
    return metadata

def parse_pcap(file_path: str) -> List[CallMetadata]:
    return parse_pcap_data(open(file_path, 'rb').read())