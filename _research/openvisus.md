---
title: "OpenVisus"
date: 2026-11-29
area: "Flagship Initiatives"
image: /assets/images/uploads/Valerio-Pascucci-Data-Access-768x361-1.png
summary: "Open-source framework for streaming, multiresolution access and interactive visualization of massive scientific data, from laptops to the cloud."
website: https://github.com/sci-visus/OpenVisus
---

[OpenVisus](https://github.com/sci-visus/OpenVisus) is the open-source distribution of the **ViSUS** framework developed at CEDMAV. It provides big-data management, analysis and visualization tools for the scientific community, and is released under the permissive BSD license.

### Key ideas

- **Hierarchical, cache-friendly data layout (IDX).** Data is reorganized along a hierarchical Z-order curve, so any region can be read at any resolution with a few contiguous reads.
- **Progressive streaming.** Users see a coarse version of a dataset immediately, and it refines as more data arrives, whether from local disk, a remote server or cloud object storage.
- **Runs anywhere.** The same data can be explored on a laptop, in a Jupyter notebook, in a web dashboard or on an HPC system.

### In practice

OpenVisus powers interactive dashboards in the [National Science Data Fabric]({{ site.baseurl }}/research/national-science-data-fabric/), including petascale NASA climate simulations explored directly from the cloud. It also provides the data-streaming layer for the ARPA-H [Harbor Health Cloud]({{ site.baseurl }}/research/harbor-health-cloud/), and it powers the commercial ViSOAR tools.

### Get started

```bash
pip install --upgrade OpenVisus
python -m OpenVisus configure
```

Related software: [openvisuspy](https://github.com/sci-visus/openvisuspy) (Python dashboards), [OpenVisusJS](https://github.com/sci-visus/OpenVisusJS) (web viewer) and [idx2](https://github.com/sci-visus/idx2) (compressed format with adaptive resolution and precision). See the [Software]({{ site.baseurl }}/software/) page for more.
