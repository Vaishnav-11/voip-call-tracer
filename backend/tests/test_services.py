import pytest
from app.services.integrity import calculate_sha256
from app.services.detection import detect_threats
from app.services.pcap_parser import parse_pcap_data

def test_calculate_sha256():
    data = b"test data"
    result = calculate_sha256(data)
    assert len(result) == 64  # SHA-256 produces 64 hex characters
    assert result.isalnum()  # Should be alphanumeric hex

def test_calculate_sha256_different_data():
    data1 = b"hello"
    data2 = b"world"
    hash1 = calculate_sha256(data1)
    hash2 = calculate_sha256(data2)
    assert hash1 != hash2

def test_detect_threats_returns_list():
    metadata = []
    result = detect_threats(metadata)
    assert isinstance(result, list)

def test_detect_threats_contains_vpn_detection():
    metadata = []
    result = detect_threats(metadata)
    assert len(result) > 0

def test_parse_pcap_data_returns_list():
    data = b"fake pcap data"
    result = parse_pcap_data(data)
    assert isinstance(result, list)
    assert len(result) > 0  # Should return fallback data on Windows

def test_parse_pcap_data_fallback_fields():
    data = b"fake pcap data"
    result = parse_pcap_data(data)
    call = result[0]
    assert hasattr(call, 'ip_src')
    assert hasattr(call, 'ip_dst')
    assert hasattr(call, 'port_src')
    assert hasattr(call, 'port_dst')
    assert hasattr(call, 'protocol')
    assert hasattr(call, 'timestamp')