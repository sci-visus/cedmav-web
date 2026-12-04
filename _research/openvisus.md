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

### History

- **2001–2004:** ViSUS (*Visualization Streams for Ultimate Scalability*) begins at Lawrence Livermore National Laboratory with DOE Laboratory Directed Research and Development funding.
- **2004:** At Supercomputing 2004 in Pittsburgh, ViSUS streams live data from an IBM Blue Gene supercomputer and receives an award.
- **2010s:** The framework moves to the University of Utah with CEDMAV and is used for neuroscience, materials science, climate, seismic, medical and geology data. The spin-off ViSUS LLC wins NSF SBIR awards for [ViSOAR]({{ site.baseurl }}/research/visoar-for-agriculture/) aerial-imagery tools.
- **2018:** ViSUS is one of 16 start-ups selected for the NSF "America's Seed Fund" pavilion at CES Eureka Park.
- **2020:** Tulane University researchers use ViSUS to study the effects of COVID-19 on lung tissue in high-resolution histological volumes.
- **2021–today:** OpenVisus becomes the data-streaming layer of the [National Science Data Fabric]({{ site.baseurl }}/research/national-science-data-fabric/) and of [Harbor Health Cloud]({{ site.baseurl }}/research/harbor-health-cloud/).
- **2025:** An NSF Pathways to Enable Open-Source Ecosystems (POSE) award ([#2449026](https://www.nsf.gov/awardsearch/showAward?AWD_ID=2449026)) supports turning OpenViSUS into a sustainable open-source ecosystem.

### Get started

```bash
pip install --upgrade OpenVisus
python -m OpenVisus configure
```

Related software: [openvisuspy](https://github.com/sci-visus/openvisuspy) (Python dashboards), [OpenVisusJS](https://github.com/sci-visus/OpenVisusJS) (web viewer) and [idx2](https://github.com/sci-visus/idx2) (compressed format with adaptive resolution and precision). See the [Software]({{ site.baseurl }}/software/) page for more.
