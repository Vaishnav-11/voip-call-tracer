from scapy.all import *
import threading
import time
import os

def get_available_interfaces():
    try:
        interfaces = get_if_list()
        if interfaces:
            return [{"name": i, "description": i} for i in interfaces if i]
    except:
        pass
    return [{"name": "eth0", "description": "Default Ethernet"}, {"name": "Wi-Fi", "description": "Wi-Fi Interface"}]

class LiveCapture:
    def __init__(self):
        self.capturing = False
        self.packets = []
        self.call_path = []
        self.start_time = None
        self.lock = threading.Lock()
        self.thread = None
        self.stop_flag = threading.Event()
    
    def start_capture(self, interface=None, duration=30):
        with self.lock:
            if self.capturing:
                return {"status": "already_capturing", "message": "Capture already in progress"}
            
            self.capturing = True
            self.packets = []
            self.call_path = []
            self.start_time = time.time()
            self.stop_flag.clear()
        
        target_interface = interface if interface else get_if_list()[0] if get_if_list() else None
        
        if not target_interface:
            with self.lock:
                self.capturing = False
            return {"status": "error", "message": "No network interface available"}
        
        def capture_packets():
            try:
                print(f"Starting capture on interface: {target_interface}")
                packets = sniff(iface=target_interface, timeout=duration, store=1)
                with self.lock:
                    self._process_packets(packets)
            except Exception as e:
                print(f"Capture error: {e}")
            finally:
                with self.lock:
                    self.capturing = False
        
        self.thread = threading.Thread(target=capture_packets, daemon=True)
        self.thread.start()
        
        return {"status": "started", "message": f"Live capture started on interface: {target_interface}"}
    
    def _process_packets(self, packets):
        self.packets = packets
        self.call_path = self._extract_voip_data(packets)
    
    def _extract_voip_data(self, packets):
        call_path = []
        for pkt in packets:
            if IP in pkt:
                call_path.append({
                    "ip_src": pkt[IP].src,
                    "ip_dst": pkt[IP].dst,
                    "protocol": self._get_protocol(pkt),
                    "timestamp": float(pkt.time) if hasattr(pkt, 'time') else time.time()
                })
        return call_path
    
    def _get_protocol(self, pkt):
        if RTP in pkt:
            return "RTP"
        elif UDP in pkt:
            return "UDP"
        elif TCP in pkt:
            return "TCP"
        elif ICMP in pkt:
            return "ICMP"
        else:
            return "OTHER"
    
    def get_current_stats(self):
        with self.lock:
            if not self.capturing and not self.call_path:
                return {"status": "no_capture", "message": "No active capture"}
            
            packets_count = len(self.packets) if self.packets else 0
            unique_src_ips = len(set(p["ip_src"] for p in self.call_path))
            unique_dst_ips = len(set(p["ip_dst"] for p in self.call_path))
            
            elapsed = time.time() - self.start_time if self.start_time else 0
            
            return {
                "status": "capturing" if self.capturing else "stopped",
                "packets_captured": packets_count,
                "unique_src_ips": unique_src_ips,
                "unique_dst_ips": unique_dst_ips,
                "call_path": self.call_path,
                "elapsed_seconds": round(elapsed, 2)
            }
    
    def stop_capture(self):
        with self.lock:
            self.capturing = False
            self.stop_flag.set()
        
        if self.thread:
            self.thread.join(timeout=2)
        
        return self.get_current_stats()
    
    def is_capturing(self):
        with self.lock:
            return self.capturing

live_capture = LiveCapture()