import struct

def get_mp4_duration(filepath_or_stream) -> float:
    opened = False
    if isinstance(filepath_or_stream, str):
        f = open(filepath_or_stream, "rb")
        opened = True
    else:
        f = filepath_or_stream

    try:
        f.seek(0, 2)
        file_size = f.tell()
        f.seek(0)

        while f.tell() < file_size:
            header = f.read(8)
            if len(header) < 8:
                break

            box_size, box_type = struct.unpack(">I4s", header)
            box_type = box_type.decode("latin1", errors="ignore")

            if box_size == 1:
                large_header = f.read(8)
                if len(large_header) < 8:
                    break
                box_size = struct.unpack(">Q", large_header)[0]
                payload_offset = 16
            else:
                payload_offset = 8

            if box_size == 0:
                box_size = file_size - f.tell() + payload_offset

            if box_type == "moov":
                moov_end = f.tell() - payload_offset + box_size
                while f.tell() < moov_end:
                    sub_header = f.read(8)
                    if len(sub_header) < 8:
                        break
                    sub_size, sub_type = struct.unpack(">I4s", sub_header)
                    sub_type = sub_type.decode("latin1", errors="ignore")

                    if sub_size == 1:
                        large_sub = f.read(8)
                        if len(large_sub) < 8:
                            break
                        sub_size = struct.unpack(">Q", large_sub)[0]
                        sub_payload_offset = 16
                    else:
                        sub_payload_offset = 8

                    if sub_type == "mvhd":
                        mvhd_payload = f.read(sub_size - sub_payload_offset)
                        if len(mvhd_payload) < 20:
                            return 0.0

                        version = mvhd_payload[0]
                        if version == 0:
                            timescale = struct.unpack(">I", mvhd_payload[12:16])[0]
                            duration = struct.unpack(">I", mvhd_payload[16:20])[0]
                        elif version == 1:
                            timescale = struct.unpack(">I", mvhd_payload[20:24])[0]
                            duration = struct.unpack(">Q", mvhd_payload[24:32])[0]
                        else:
                            return 0.0

                        if timescale > 0:
                            return float(duration) / float(timescale)
                        return 0.0
                    else:
                        f.seek(sub_size - sub_payload_offset, 1)
                break
            else:
                f.seek(box_size - payload_offset, 1)

        return 0.0
    except Exception as e:
        print(f"Error parsing MP4: {e}")
        return 0.0
    finally:
        if opened:
            f.close()
